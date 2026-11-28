import requests
import json

api = 'http://127.0.0.1:3000/api'

print('====================================================')
print('BOLOSAFE LIVE REAL-WORLD VERIFICATION SUITE')
print('====================================================\n')

# 1. Backend & Proxy Health Check
h = requests.get(f'{api}/health').json()
print('[TEST 1] Backend Health & Zero-API-Key Mode:')
print(f" - Status: {h['status']}")
print(f" - AI Key Configured: {h['ai_key_configured']}")
print(f" - Engine: {h['engine']}")
assert h['status'] == 'healthy'
assert h['ai_key_configured'] is False
print(' RESULT: PASSED\n')

# 2. Fake KYC Message
print('[TEST 2] Message Scanner - Fake KYC Message:')
res_kyc = requests.post(f'{api}/analyze/message', json={
    'message': 'Your bank account will be blocked today within 24 hours. Complete your KYC immediately using this link http://bit.ly/sbi-kyc',
    'language': 'en'
}).json()
print(f" - Verdict: {res_kyc['risk_level']} (Score: {res_kyc['risk_score']}/100)")
print(f" - Warnings Detected ({len(res_kyc['warning_signs'])}):")
for w in res_kyc['warning_signs']:
    print(f"    * [{w['severity']}] {w['indicator']}: {w['explanation'][:60]}...")
assert res_kyc['risk_level'] == 'HIGH RISK'
assert res_kyc['risk_score'] >= 80
print(' RESULT: PASSED\n')

# 3. OTP Theft Fraud
print('[TEST 3] Message Scanner - OTP Theft:')
res_otp = requests.post(f'{api}/analyze/message', json={
    'message': 'Your bank representative needs your OTP to verify your account.',
    'language': 'en'
}).json()
print(f" - Verdict: {res_otp['risk_level']} (Score: {res_otp['risk_score']}/100)")
print(f" - Warnings: {[w['indicator'] for w in res_otp['warning_signs']]}")
assert res_otp['risk_level'] == 'HIGH RISK'
assert any('OTP' in w['category'] for w in res_otp['warning_signs'])
print(' RESULT: PASSED\n')

# 4. Fraudulent UPI Request
print('[TEST 4] Message Scanner - Fraudulent UPI Collect Request:')
res_upi = requests.post(f'{api}/analyze/message', json={
    'message': 'Approve this UPI request to receive your refund of Rs 5000.',
    'language': 'en'
}).json()
print(f" - Verdict: {res_upi['risk_level']} (Score: {res_upi['risk_score']}/100)")
print(f" - Warnings: {[w['indicator'] for w in res_upi['warning_signs']]}")
assert res_upi['risk_level'] == 'HIGH RISK'
assert any('UPI' in w['category'] for w in res_upi['warning_signs'])
print(' RESULT: PASSED\n')

# 5. Suspicious Phishing URL
print('[TEST 5] URL Scanner - Lookalike Deceptive URL:')
res_url_bad = requests.post(f'{api}/analyze/url', json={
    'url': 'http://sbi-kyc-verification.xyz/login.php?update=pan',
    'language': 'en'
}).json()
print(f" - Verdict: {res_url_bad['risk_level']} (Score: {res_url_bad['risk_score']}/100)")
for w in res_url_bad['warning_signs']:
    print(f"    * [{w['severity']}] {w['indicator']}")
assert res_url_bad['risk_level'] == 'HIGH RISK'
print(' RESULT: PASSED\n')

# 6. Normal Legitimate URL
print('[TEST 6] URL Scanner - Legitimate Bank Domain:')
res_url_good = requests.post(f'{api}/analyze/url', json={
    'url': 'https://www.onlinesbi.sbi',
    'language': 'en'
}).json()
print(f" - Verdict: {res_url_good['risk_level']} (Score: {res_url_good['risk_score']}/100)")
assert res_url_good['risk_level'] == 'LOW RISK'
print(' RESULT: PASSED\n')

# 7. Normal Legitimate SMS
print('[TEST 7] Message Scanner - Legitimate Credit SMS:')
res_sms_good = requests.post(f'{api}/analyze/message', json={
    'message': 'Your SBI A/c XX1234 was credited with INR 2,500.00 on 28-Nov-26 by UPI/Transfer. Available balance: INR 18,450.00. -SBI',
    'language': 'en'
}).json()
print(f" - Verdict: {res_sms_good['risk_level']} (Score: {res_sms_good['risk_score']}/100)")
assert res_sms_good['risk_level'] == 'LOW RISK'
print(' RESULT: PASSED\n')

# 8. Languages & Voice Engine Support Map
print('[TEST 8] 14 Supported Languages & Voice Support Classification:')
langs = requests.get(f'{api}/languages').json()['languages']
print(f" - Total Languages: {len(langs)}")
for l in langs:
    print(f"    * {l['code']} ({l['name']} / {l['native_name']}): {l['voice_support_level']}")
assert len(langs) == 14
print(' RESULT: PASSED\n')

# 9. Emergency Guidance (1930)
print('[TEST 9] Emergency Guidance & Helplines:')
emg = requests.get(f'{api}/safety/emergency').json()
print(f" - Helpline: {emg['helpline_number']} ({emg['helpline_name']})")
print(f" - Portal: {emg['portal_url']}")
assert emg['helpline_number'] == '1930'
print(' RESULT: PASSED\n')

print('====================================================')
print('ALL REAL-WORLD VERIFICATION SUITE TESTS PASSED 100%!')
print('====================================================')
