# MongoDB Payments Collection Integration Guide

## Overview
This guide explains how to use the newly created MongoDB payments collection for storing payment-related data in your tour travel application.

## Database Connection
- **Connection String**: `mongodb://localhost:27017/tour-travel`
- **Database**: `tour-travel`
- **Collection**: `payments` (automatically created)

## Payment Schema
The payments collection includes the following fields:

```javascript
{
  _id: ObjectId,                    // Auto-generated payment ID
  bookingId: ObjectId,              // Reference to Booking collection
  userId: ObjectId,                 // Reference to User collection
  packageId: ObjectId,              // Reference to Package collection
  paymentMode: String,              // 'UPI' | 'Debit Card' | 'Credit Card' | 'Net Banking'
  baseAmount: Number,               // Base package amount
  gstAmount: Number,                // GST amount
  totalAmount: Number,              // Total amount (base + GST)
  paymentStatus: String,            // 'Success' | 'Failed' | 'Pending'
  transactionId: String,            // Auto-generated unique transaction ID
  paymentDate: Date,                // Payment timestamp
  createdAt: Date,                  // Record creation timestamp
  updatedAt: Date                   // Record update timestamp
}
```

## API Endpoints

### 1. Create Payment
```
POST /api/payments
```

**Request Body:**
```json
{
  "bookingId": "booking_object_id",
  "userId": "user_object_id",
  "packageId": "package_object_id",
  "paymentMode": "UPI",
  "baseAmount": 5000,
  "gstAmount": 900,
  "totalAmount": 5900,
  "paymentStatus": "Success"
}
```

### 2. Get Payment by ID
```
GET /api/payments/:id
```

### 3. Get Payments by User ID
```
GET /api/payments/user/:userId
```

### 4. Update Payment Status
```
PATCH /api/payments/:id
```

**Request Body:**
```json
{
  "paymentStatus": "Success"
}
```

## Usage Example

### Frontend Integration (Angular)
```typescript
// Create payment after successful booking
createPayment(paymentData: any) {
  return this.http.post('/api/payments', paymentData);
}

// Get payment details
getPaymentDetails(paymentId: string) {
  return this.http.get(`/api/payments/${paymentId}`);
}

// Get user's payment history
getUserPaymentHistory(userId: string) {
  return this.http.get(`/api/payments/user/${userId}`);
}
```

## Testing

### Test the Payment Collection
Run the test script to verify the payment collection works:

```bash
cd server
node test-payment.js
```

This will:
1. Connect to MongoDB
2. Create a sample payment record
3. Verify the collection is working
4. Close the connection

### Manual Testing with Postman/curl
```bash
# Create a payment
curl -X POST http://localhost:3000/api/payments \
  -H "Content-Type: application/json" \
  -d '{
    "bookingId": "507f1f77bcf86cd799439011",
    "userId": "507f1f77bcf86cd799439012",
    "packageId": "507f1f77bcf86cd799439013",
    "paymentMode": "UPI",
    "baseAmount": 5000,
    "gstAmount": 900,
    "totalAmount": 5900,
    "paymentStatus": "Success"
  }'
```

## Features

### Automatic Transaction ID Generation
- Transaction IDs are automatically generated in format: `TXN{timestamp}{random_string}`
- Example: `TXN1701234567890ABC123`

### Error Handling
- Comprehensive error handling for database operations
- Validation for all required fields
- Duplicate transaction ID handling

### Payment Status Tracking
- Track payments through different stages: Pending → Success/Failed
- Update payment status as needed

### Data Relationships
- References to Booking, User, and Package collections
- Populated data when retrieving payment details

## Security Considerations
- Input validation for all payment fields
- Enum validation for payment modes and statuses
- Unique transaction IDs to prevent duplicates

## Next Steps
1. Integrate the payment API with your frontend payment form
2. Update the booking success page to store payment data
3. Add payment history functionality for users
4. Implement admin panel payment management

## File Structure
```
server/
├── models/Payment.js              # Payment schema
├── controllers/payment.controller.js  # Payment logic
├── routes/payments.js             # Payment routes
├── test-payment.js               # Test script
└── server.js                     # Updated with payment routes
```
