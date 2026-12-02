-- Persist whether each order has been seen in the admin dashboard.
ALTER TABLE orders ADD COLUMN admin_read_at TEXT;

-- Existing orders are treated as already seen; newly inserted orders remain unread.
UPDATE orders
SET admin_read_at = COALESCE(created_at, datetime('now'))
WHERE admin_read_at IS NULL;
