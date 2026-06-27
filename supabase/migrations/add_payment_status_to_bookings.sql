-- Add payment_status column to bookings table
ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS payment_status text default 'pending' check (payment_status in ('pending', 'paid', 'failed', 'refunded'));
