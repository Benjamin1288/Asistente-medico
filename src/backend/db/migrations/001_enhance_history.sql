-- Enhance history table with more detailed information
ALTER TABLE history 
ADD COLUMN IF NOT EXISTS symptoms text,
ADD COLUMN IF NOT EXISTS recommendations text[],
ADD COLUMN IF NOT EXISTS severity text,
ADD COLUMN IF NOT EXISTS follow_up_date timestamptz,
ADD COLUMN IF NOT EXISTS status text DEFAULT 'active';

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_history_created_at ON history(created_at);

-- Add a view for recent consultations
CREATE OR REPLACE VIEW recent_consultations AS
SELECT 
    id,
    user_input,
    symptoms,
    diagnosis,
    recommendations,
    severity,
    created_at,
    status
FROM history
ORDER BY created_at DESC;