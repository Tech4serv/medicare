<?php
// Google Sheets Configuration for Contact Form
$contact_google_sheet_url = "https://script.google.com/macros/s/AKfycbxRGNtKNx5iZgopnUHhCfKPTBNP9T3RxSeNFh-jXkHRKAmKZRSXq1naqCUskf0qgAvL/exec";

// Get form data
$firstName = $_POST['firstName'] ?? '';
$lastName = $_POST['lastName'] ?? '';
$email = $_POST['email'] ?? '';
$phone = $_POST['phone'] ?? '';
$address = $_POST['address'] ?? '';
$message = $_POST['message'] ?? '';

// Prepare data for Google Sheets
$data = array(
    'firstName' => $firstName,
    'lastName' => $lastName,
    'email' => $email,
    'phone' => $phone,
    'address' => $address,
    'message' => $message,
    'timestamp' => date('Y-m-d H:i:s'),
    'type' => 'contact'
);

// Send data to Google Sheets
$ch = curl_init($contact_google_sheet_url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
curl_setopt($ch, CURLOPT_HTTPHEADER, array('Content-Type: application/json'));

$response = curl_exec($ch);
curl_close($ch);

// Return response
if ($response) {
    echo "Contact form submitted successfully";
} else {
    echo "Error submitting contact form";
}
?>