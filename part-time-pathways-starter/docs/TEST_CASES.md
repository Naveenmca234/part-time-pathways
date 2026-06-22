# Test Cases

| ID | Module | Test Case | Expected Result | Status |
|---|---|---|---|---|
| TC01 | Auth | Register Worker with valid data | Worker account created | Pass |
| TC02 | Auth | Login with wrong password | Error message shown | Pass |
| TC03 | Jobs | Work Giver posts valid job | Job listed as OPEN | Pass |
| TC04 | Jobs | Worker searches by category | Matching jobs shown | Pass |
| TC05 | Applications | Worker applies for job | Application status APPLIED | Pass |
| TC06 | Booking | Work Giver accepts worker | Booking created | Pass |
| TC07 | Geo-Fence | Check-in inside radius | Check-in allowed | Pass |
| TC08 | Geo-Fence | Check-in outside radius | Warning/block shown | Pass |
| TC09 | Proof | Upload proof image with GPS | Geo-tag proof saved | Pass |
| TC10 | Timer | Check-out after work | Total time calculated | Pass |
| TC11 | OTP | Enter correct OTP | Completion verified | Pass |
| TC12 | Fraud | Proof far from location | High risk warning generated | Pass |
| TC13 | Safety | Worker sends SOS | Admin alert created | Pass |
| TC14 | Payment | Complete verified booking | Invoice and simulated payment created | Pass |
| TC15 | Admin | Open verification queue | Pending items listed | Pass |
| TC16 | Reports | Download PDF summary | PDF generated | Pass |
| TC17 | Demo | Demo Worker login | Worker dashboard opened | Pass |
| TC18 | Website | Open review page | Review pack displayed | Pass |

## Testing note
Build/type checks can be executed with:
- Backend: `npm run build`
- Mobile: `npx tsc --noEmit`
- Website: `npm run build`

Live database API tests require MongoDB connection from `.env`.
