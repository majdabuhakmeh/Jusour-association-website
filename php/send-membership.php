<?php
// send-membership.php — Jusoor e.V. — PHP 5.6+ compatible

// CONFIG
$RECIPIENT   = 'info@jusour.de';
$SENDER      = 'noreply@jusour.de';
$SITE_URL    = 'https://jusour.de';
$MAX_TRIES   = 5;
$RATE_WINDOW = 3600;
$RECAP_KEY   = '6LfQmAktAAAAAHLJpUIC_sB9AWx8NYSQjgDVnEp9';
$RECAP_MIN   = 0.5;

// HEADERS
header('Content-Type: application/json; charset=UTF-8');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');

// POST ONLY
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo '{"error":"Method not allowed"}';
    exit;
}

// LANGUAGE
$lang = 'de';
if (isset($_POST['form_lang'])) {
    $l = strtolower(trim($_POST['form_lang']));
    if ($l === 'ar' || $l === 'de' || $l === 'en') $lang = $l;
}

// MESSAGES
$msgs = array();

$msgs['ar'] = array(
    'name_required'    => 'الاسم الكامل مطلوب.',
    'name_invalid'     => 'الاسم يجب أن يحتوي على حروف فقط (5-80 حرف).',
    'name_short'       => 'يرجى إدخال الاسم واللقب.',
    'email_required'   => 'البريد الإلكتروني مطلوب.',
    'email_invalid'    => 'صيغة البريد الإلكتروني غير صحيحة.',
    'email_blocked'    => 'يرجى استخدام بريد إلكتروني حقيقي.',
    'phone_required'   => 'رقم الهاتف مطلوب.',
    'phone_invalid'    => 'رقم الهاتف غير صحيح.',
    'address_required' => 'العنوان مطلوب.',
    'address_short'    => 'يرجى إدخال العنوان الكامل.',
    'dob_required'     => 'تاريخ الميلاد مطلوب.',
    'dob_invalid'      => 'تاريخ الميلاد غير صحيح.',
    'dob_underage'     => 'يجب أن يكون عمرك 18 سنة على الأقل.',
    'holder_required'  => 'اسم صاحب الحساب مطلوب.',
    'holder_invalid'   => 'اسم صاحب الحساب يجب أن يحتوي على حروف فقط.',
    'iban_required'    => 'رقم IBAN مطلوب.',
    'iban_invalid'     => 'رقم IBAN غير صحيح. مثال: DE89370400440532013000',
    'iban_length'      => 'طول رقم IBAN غير صحيح.',
    'bic_invalid'      => 'رمز BIC غير صحيح.',
    'payment_invalid'  => 'يرجى اختيار طريقة الدفع.',
    'statute_req'      => 'يجب الموافقة على النظام الأساسي.',
    'sepa_req'         => 'يجب الموافقة على تفويض السحب البنكي.',
    'privacy_req'      => 'يجب الموافقة على سياسة الخصوصية.',
    'rate_limit'       => 'عدد كبير من المحاولات. يرجى الانتظار ساعة.',
    'recap_fail'       => 'فشل التحقق الأمني. يرجى تحديث الصفحة.',
    'mail_fail'        => 'خطأ في الإرسال. تواصل معنا على info@jusour.de',
    'success'          => 'تم إرسال طلبك بنجاح! سنتواصل معك قريباً.',
);

$msgs['de'] = array(
    'name_required'    => 'Vollständiger Name ist erforderlich.',
    'name_invalid'     => 'Name darf nur Buchstaben enthalten (5-80 Zeichen).',
    'name_short'       => 'Bitte Vor- und Nachname eingeben.',
    'email_required'   => 'E-Mail-Adresse ist erforderlich.',
    'email_invalid'    => 'E-Mail-Format ist ungültig.',
    'email_blocked'    => 'Bitte eine echte E-Mail-Adresse verwenden.',
    'phone_required'   => 'Telefonnummer ist erforderlich.',
    'phone_invalid'    => 'Telefonnummer ist ungültig.',
    'address_required' => 'Adresse ist erforderlich.',
    'address_short'    => 'Bitte vollständige Adresse eingeben.',
    'dob_required'     => 'Geburtsdatum ist erforderlich.',
    'dob_invalid'      => 'Geburtsdatum ist ungültig.',
    'dob_underage'     => 'Sie müssen mindestens 18 Jahre alt sein.',
    'holder_required'  => 'Kontoinhaber ist erforderlich.',
    'holder_invalid'   => 'Kontoinhaber darf nur Buchstaben enthalten.',
    'iban_required'    => 'IBAN ist erforderlich.',
    'iban_invalid'     => 'IBAN ist ungültig. Beispiel: DE89370400440532013000',
    'iban_length'      => 'IBAN-Länge ist ungültig.',
    'bic_invalid'      => 'BIC ist ungültig (8 oder 11 Zeichen).',
    'payment_invalid'  => 'Bitte Zahlungshäufigkeit auswählen.',
    'statute_req'      => 'Zustimmung zur Satzung ist erforderlich.',
    'sepa_req'         => 'SEPA-Lastschriftmandat ist erforderlich.',
    'privacy_req'      => 'Zustimmung zur Datenschutzerklärung ist erforderlich.',
    'rate_limit'       => 'Zu viele Versuche. Bitte eine Stunde warten.',
    'recap_fail'       => 'Sicherheitsprüfung fehlgeschlagen. Bitte Seite neu laden.',
    'mail_fail'        => 'Fehler beim Senden. Kontaktieren Sie uns: info@jusour.de',
    'success'          => 'Ihr Antrag wurde erfolgreich gesendet!',
);

$msgs['en'] = array(
    'name_required'    => 'Full name is required.',
    'name_invalid'     => 'Name must contain only letters (5-80 characters).',
    'name_short'       => 'Please enter your first and last name.',
    'email_required'   => 'Email address is required.',
    'email_invalid'    => 'Invalid email format.',
    'email_blocked'    => 'Please use a real email address.',
    'phone_required'   => 'Phone number is required.',
    'phone_invalid'    => 'Invalid phone number.',
    'address_required' => 'Address is required.',
    'address_short'    => 'Please enter your full address.',
    'dob_required'     => 'Date of birth is required.',
    'dob_invalid'      => 'Invalid date of birth.',
    'dob_underage'     => 'You must be at least 18 years old.',
    'holder_required'  => 'Account holder name is required.',
    'holder_invalid'   => 'Account holder must contain only letters.',
    'iban_required'    => 'IBAN is required.',
    'iban_invalid'     => 'Invalid IBAN. Example: DE89370400440532013000',
    'iban_length'      => 'Invalid IBAN length.',
    'bic_invalid'      => 'Invalid BIC (must be 8 or 11 characters).',
    'payment_invalid'  => 'Please select a payment frequency.',
    'statute_req'      => 'You must agree to the statute.',
    'sepa_req'         => 'SEPA direct debit authorization is required.',
    'privacy_req'      => 'You must agree to the privacy policy.',
    'rate_limit'       => 'Too many attempts. Please wait an hour.',
    'recap_fail'       => 'Security check failed. Please reload the page.',
    'mail_fail'        => 'Error sending. Please contact us at info@jusour.de',
    'success'          => 'Your application was sent successfully!',
);

$m = $msgs[$lang];

// GET IP
$ip = $_SERVER['REMOTE_ADDR'];
if (!empty($_SERVER['HTTP_X_FORWARDED_FOR'])) {
    $parts = explode(',', $_SERVER['HTTP_X_FORWARDED_FOR']);
    $maybe = trim($parts[0]);
    if (filter_var($maybe, FILTER_VALIDATE_IP)) $ip = $maybe;
}

// HONEYPOT
if (!empty($_POST['website'])) {
    echo '{"success":true}';
    exit;
}

// RATE LIMIT
$rate_file = sys_get_temp_dir() . '/jusoor_' . md5($ip) . '.json';
$now = time();
if (file_exists($rate_file)) {
    $rate = json_decode(file_get_contents($rate_file), true);
} else {
    $rate = array('count' => 0, 'first' => $now);
}
if ($now - $rate['first'] > $RATE_WINDOW) {
    $rate = array('count' => 0, 'first' => $now);
}
$rate['count']++;
file_put_contents($rate_file, json_encode($rate), LOCK_EX);
if ($rate['count'] > $MAX_TRIES) {
    http_response_code(429);
    echo json_encode(array('error' => $m['rate_limit']));
    exit;
}

// RECAPTCHA
function checkRecaptcha($token, $ip, $secret, $min_score) {
    if (empty($token)) return false;
    $params = 'secret=' . urlencode($secret) . '&response=' . urlencode($token) . '&remoteip=' . urlencode($ip);
    $result = false;
    if (function_exists('curl_init')) {
        $ch = curl_init('https://www.google.com/recaptcha/api/siteverify');
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, $params);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_TIMEOUT, 10);
        $resp = curl_exec($ch);
        curl_close($ch);
        if ($resp) $result = json_decode($resp, true);
    } elseif (ini_get('allow_url_fopen')) {
        $ctx = stream_context_create(array('http' => array(
            'method'  => 'POST',
            'header'  => 'Content-Type: application/x-www-form-urlencoded',
            'content' => $params,
            'timeout' => 10,
        )));
        $resp = @file_get_contents('https://www.google.com/recaptcha/api/siteverify', false, $ctx);
        if ($resp) $result = json_decode($resp, true);
    } else {
        return true; // can't verify, allow through
    }
    if (!$result || !isset($result['success'])) return false;
    return $result['success'] === true && isset($result['score']) && floatval($result['score']) >= $min_score;
}

$token = isset($_POST['recaptcha_token']) ? trim($_POST['recaptcha_token']) : '';
if (!empty($token) && !checkRecaptcha($token, $ip, $RECAP_KEY, $RECAP_MIN)) {
    http_response_code(403);
    echo json_encode(array('error' => $m['recap_fail']));
    exit;
}

// CLEAN HELPER
function cl($v) {
    return htmlspecialchars(trim($v), ENT_QUOTES, 'UTF-8');
}

// GET FIELDS
$full_name  = isset($_POST['full_name'])         ? cl($_POST['full_name'])         : '';
$email      = isset($_POST['email'])             ? trim($_POST['email'])           : '';
$phone      = isset($_POST['phone'])             ? cl($_POST['phone'])             : '';
$address    = isset($_POST['address'])           ? cl($_POST['address'])           : '';
$birth_date = isset($_POST['birth_date'])        ? cl($_POST['birth_date'])        : '';
$holder     = isset($_POST['account_holder'])    ? cl($_POST['account_holder'])    : '';
$iban       = isset($_POST['iban'])              ? strtoupper(preg_replace('/\s+/', '', trim($_POST['iban']))) : '';
$bic        = isset($_POST['bic'])               ? strtoupper(trim($_POST['bic'])) : '';
$payment    = isset($_POST['payment_frequency']) ? cl($_POST['payment_frequency']) : '';
$statute    = !empty($_POST['accept_statute']);
$sepa       = !empty($_POST['accept_sepa']);
$privacy    = !empty($_POST['accept_privacy']);

// VALIDATE
$errors = array();

if ($full_name === '') {
    $errors[] = $m['name_required'];
} elseif (!preg_match('/^[\p{L}\s\-\'\.]{5,80}$/u', $full_name)) {
    $errors[] = $m['name_invalid'];
} elseif (substr_count(trim($full_name), ' ') < 1) {
    $errors[] = $m['name_short'];
}

if ($email === '') {
    $errors[] = $m['email_required'];
} elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = $m['email_invalid'];
} else {
    $blocked = array('mailnull.com','guerrillamail.com','tempmail.com','throwam.com',
                     'yopmail.com','sharklasers.com','dispostable.com','maildrop.cc',
                     'trashmail.com','fakeinbox.com','mailinator.com','spam4.me');
    $parts = explode('@', $email);
    $domain = strtolower($parts[1]);
    if (in_array($domain, $blocked)) $errors[] = $m['email_blocked'];
}

if ($phone === '') {
    $errors[] = $m['phone_required'];
} elseif (!preg_match('/^[\+\d\s\-\(\)]{7,20}$/', $phone)) {
    $errors[] = $m['phone_invalid'];
}

if ($address === '') {
    $errors[] = $m['address_required'];
} elseif (mb_strlen($address) < 10) {
    $errors[] = $m['address_short'];
}

if ($birth_date === '') {
    $errors[] = $m['dob_required'];
} else {
    $dob_ts = strtotime($birth_date);
    if (!$dob_ts) {
        $errors[] = $m['dob_invalid'];
    } elseif ($dob_ts > strtotime('-18 years')) {
        $errors[] = $m['dob_underage'];
    } elseif ($dob_ts < strtotime('-100 years')) {
        $errors[] = $m['dob_invalid'];
    }
}

if ($holder === '') {
    $errors[] = $m['holder_required'];
} elseif (!preg_match('/^[\p{L}\s\-\'\.]{3,80}$/u', $holder)) {
    $errors[] = $m['holder_invalid'];
}

if ($iban === '') {
    $errors[] = $m['iban_required'];
} elseif (!preg_match('/^[A-Z]{2}[0-9]{2}[A-Z0-9]{1,30}$/', $iban)) {
    $errors[] = $m['iban_invalid'];
} elseif (strlen($iban) < 15 || strlen($iban) > 34) {
    $errors[] = $m['iban_length'];
}

if ($bic !== '' && !preg_match('/^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$/i', $bic)) {
    $errors[] = $m['bic_invalid'];
}

if ($payment !== 'monthly' && $payment !== 'yearly') $errors[] = $m['payment_invalid'];
if (!$statute)  $errors[] = $m['statute_req'];
if (!$sepa)     $errors[] = $m['sepa_req'];
if (!$privacy)  $errors[] = $m['privacy_req'];

if (!empty($errors)) {
    http_response_code(400);
    echo json_encode(array('errors' => $errors));
    exit;
}

// BUILD EMAIL
$pay_labels = array(
    'ar' => array('monthly' => 'شهري (15 يورو)', 'yearly' => 'سنوي (180 يورو)'),
    'de' => array('monthly' => 'Monatlich (15 Euro)', 'yearly' => 'Jährlich (180 Euro)'),
    'en' => array('monthly' => 'Monthly (15 Euro)', 'yearly' => 'Yearly (180 Euro)'),
);
$pay_label = isset($pay_labels[$lang][$payment]) ? $pay_labels[$lang][$payment] : $payment;
$timestamp = date('Y-m-d H:i:s');

$body  = "New Membership Application - Jusoor e.V.\n";
$body .= "==========================================\n\n";
$body .= "Language: {$lang}\n\n";
$body .= "Full Name:      {$full_name}\n";
$body .= "Email:          {$email}\n";
$body .= "Phone:          {$phone}\n";
$body .= "Address:        {$address}\n";
$body .= "Date of Birth:  {$birth_date}\n\n";
$body .= "Account Holder: {$holder}\n";
$body .= "IBAN:           {$iban}\n";
$body .= "BIC:            {$bic}\n";
$body .= "Payment:        {$pay_label}\n\n";
$body .= "Agreements: Statute=Yes | SEPA=Yes | Privacy=Yes\n\n";
$body .= "IP:             {$ip}\n";
$body .= "Submitted:      {$timestamp}\n";

$subject  = '=?UTF-8?B?' . base64_encode('Membership Application - ' . $full_name) . '?=';
$headers  = 'From: ' . $SENDER . "\r\n";
$headers .= 'Reply-To: ' . $email . "\r\n";
$headers .= 'Content-Type: text/plain; charset=UTF-8' . "\r\n";
$headers .= 'Content-Transfer-Encoding: 8bit' . "\r\n";

// SEND
$sent = mail($RECIPIENT, $subject, $body, $headers);
if (!$sent) {
    error_log('[Jusoor] mail() failed - IP:' . $ip . ' Email:' . $email);
    http_response_code(500);
    echo json_encode(array('error' => $m['mail_fail']));
    exit;
}

// LOG
$log = sys_get_temp_dir() . '/jusoor_log.txt';
file_put_contents($log, '[' . $timestamp . '] lang=' . $lang . ' IP=' . $ip . ' Name=' . $full_name . ' Email=' . $email . "\n", FILE_APPEND | LOCK_EX);

// SUCCESS
echo json_encode(array('success' => true, 'message' => $m['success']));
exit;