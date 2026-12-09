<?php
/**
 * Flight search through SerpAPI (Google Flights engine).
 *
 * The API key never reaches the browser. It is read from SERPAPI_KEY or from
 * /home/<account>/secure/serpapi-key.txt (outside public_html).
 * Responses are cached for 10 minutes to save SerpAPI credits.
 */
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

function respond(int $status, array $body): void
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    respond(405, ['ok' => false, 'code' => 'method']);
}

$secure = dirname(__DIR__, 2) . '/secure';
$key = getenv('SERPAPI_KEY') ?: trim((string) @file_get_contents($secure . '/serpapi-key.txt'));
if ($key === '') {
    respond(503, ['ok' => false, 'code' => 'not_configured']);
}

$q = static fn (string $name, string $default = ''): string => trim((string) ($_GET[$name] ?? $default));
$from = strtoupper($q('from'));
$to = strtoupper($q('to'));
$date = $q('date');
$return = $q('return');
$adults = (int) $q('adults', '1');
$children = (int) $q('children', '0');
$infants = (int) $q('infants', '0');
$cabin = (int) $q('cabin', '1');
$direct = $q('direct') === '1';
$token = $q('departure_token');
$currencies = ['IDR', 'AUD', 'CAD', 'CNY', 'GBP', 'JPY', 'KRW', 'MYR', 'NZD', 'PHP', 'SGD', 'USD', 'VND'];
$currency = in_array(strtoupper($q('currency', 'IDR')), $currencies, true) ? strtoupper($q('currency', 'IDR')) : 'IDR';
$hl = in_array($q('hl', 'id'), ['id', 'en', 'ja', 'ko', 'th', 'vi', 'ms', 'tr', 'pt', 'zh-CN', 'zh-TW', 'fil'], true) ? $q('hl', 'id') : 'en';

$validDate = static function (string $value): bool {
    $parsed = DateTimeImmutable::createFromFormat('!Y-m-d', $value);
    return $parsed !== false && $parsed->format('Y-m-d') === $value && $value >= date('Y-m-d', time() - 86400);
};
if (!preg_match('/^[A-Z]{3}$/', $from) || !preg_match('/^[A-Z]{3}$/', $to) || $from === $to || !$validDate($date)
    || ($return !== '' && (!$validDate($return) || $return < $date))
    || $adults < 1 || $children < 0 || $infants < 0 || $infants > $adults || $adults + $children + $infants > 9
    || $cabin < 1 || $cabin > 4 || ($token !== '' && (strlen($token) > 4096 || $return === ''))) {
    respond(422, ['ok' => false, 'code' => 'invalid']);
}

$params = [
    'engine' => 'google_flights',
    'departure_id' => $from,
    'arrival_id' => $to,
    'outbound_date' => $date,
    'type' => $return !== '' ? '1' : '2',
    'travel_class' => (string) $cabin,
    'adults' => (string) $adults,
    'children' => (string) $children,
    'infants_on_lap' => (string) $infants,
    'stops' => $direct ? '1' : '0',
    'currency' => $currency,
    'hl' => $hl,
    'gl' => 'id',
];
if ($return !== '') {
    $params['return_date'] = $return;
}
if ($token !== '') {
    $params['departure_token'] = $token;
}

// Cache and a light per-visitor limit, kept outside the web root.
$cacheDir = $secure . '/flight-cache';
if (!is_dir($cacheDir)) {
    @mkdir($cacheDir, 0700, true);
}
$cacheFile = $cacheDir . '/' . hash('sha256', json_encode($params)) . '.json';
if (is_file($cacheFile) && filemtime($cacheFile) > time() - 600) {
    echo file_get_contents($cacheFile);
    exit;
}
$ipFile = $cacheDir . '/ip-' . hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . date('YmdH')) . '.txt';
$count = (int) @file_get_contents($ipFile);
if ($count >= 60) {
    respond(429, ['ok' => false, 'code' => 'rate_limited']);
}
@file_put_contents($ipFile, (string) ($count + 1), LOCK_EX);
if (random_int(1, 50) === 1) {
    foreach (glob($cacheDir . '/*') ?: [] as $old) {
        if (filemtime($old) < time() - 7200) {
            @unlink($old);
        }
    }
}

$endpoint = getenv('SERPAPI_ENDPOINT') ?: 'https://serpapi.com/search.json';
$url = $endpoint . '?' . http_build_query($params + ['api_key' => $key]);
$curl = curl_init($url);
curl_setopt_array($curl, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 40, CURLOPT_CONNECTTIMEOUT => 10]);
$raw = curl_exec($curl);
$status = (int) curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
curl_close($curl);
$data = is_string($raw) ? json_decode($raw, true) : null;

if (!is_array($data)) {
    respond(502, ['ok' => false, 'code' => 'upstream']);
}
if (isset($data['error']) && empty($data['best_flights']) && empty($data['other_flights'])) {
    // "No results" is an answer, not a failure. Anything else (bad key, no credits) is.
    if (stripos((string) $data['error'], 'hasn') !== false || stripos((string) $data['error'], 'no results') !== false) {
        $data = ['best_flights' => [], 'other_flights' => []];
    } else {
        error_log('SerpAPI flights: ' . $data['error']);
        respond($status >= 400 && $status < 500 ? 502 : 503, ['ok' => false, 'code' => 'upstream']);
    }
}

$airport = static fn (array $a): array => ['id' => (string) ($a['id'] ?? ''), 'name' => (string) ($a['name'] ?? ''), 'time' => (string) ($a['time'] ?? '')];
$options = [];
foreach (['best_flights' => true, 'other_flights' => false] as $group => $best) {
    foreach ($data[$group] ?? [] as $option) {
        if (!isset($option['price'], $option['flights']) || !is_array($option['flights'])) {
            continue;
        }
        $segments = array_map(static fn (array $s): array => [
            'airline' => (string) ($s['airline'] ?? ''),
            'logo' => (string) ($s['airline_logo'] ?? ''),
            'flightNumber' => (string) ($s['flight_number'] ?? ''),
            'aircraft' => (string) ($s['airplane'] ?? ''),
            'travelClass' => (string) ($s['travel_class'] ?? ''),
            'duration' => (int) ($s['duration'] ?? 0),
            'overnight' => !empty($s['overnight']),
            'from' => $airport($s['departure_airport'] ?? []),
            'to' => $airport($s['arrival_airport'] ?? []),
        ], $option['flights']);
        $airlines = array_values(array_unique(array_filter(array_column($segments, 'airline'))));
        $options[] = [
            'id' => hash('crc32b', json_encode($segments) . $option['price']),
            'best' => $best,
            'price' => (float) $option['price'],
            'duration' => (int) ($option['total_duration'] ?? array_sum(array_column($segments, 'duration'))),
            'airlines' => $airlines,
            'logo' => (string) ($option['airline_logo'] ?? ($segments[0]['logo'] ?? '')),
            'segments' => $segments,
            'layovers' => array_map(static fn (array $l): array => ['id' => (string) ($l['id'] ?? ''), 'name' => (string) ($l['name'] ?? ''), 'duration' => (int) ($l['duration'] ?? 0), 'overnight' => !empty($l['overnight'])], $option['layovers'] ?? []),
            'departureToken' => (string) ($option['departure_token'] ?? ''),
        ];
    }
}

$body = json_encode([
    'ok' => true,
    'currency' => $currency,
    'roundTrip' => $return !== '',
    'leg' => $token !== '' ? 'return' : 'outbound',
    'flights' => $options,
    'priceLevel' => (string) ($data['price_insights']['price_level'] ?? ''),
    'googleFlightsUrl' => (string) ($data['search_metadata']['google_flights_url'] ?? ''),
], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
@file_put_contents($cacheFile, $body, LOCK_EX);
echo $body;
