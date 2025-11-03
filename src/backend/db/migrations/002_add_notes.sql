-- Add notes and expanded details to history table
ALTER TABLE history
ADD COLUMN IF NOT EXISTS notes text[],
ADD COLUMN IF NOT EXISTS last_updated timestamptz DEFAULT now(),
ADD COLUMN IF NOT EXISTS is_expanded boolean DEFAULT false;

-- Create notes table for more detailed tracking
CREATE TABLE IF NOT EXISTS diagnosis_notes (
    id bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    history_id bigint REFERENCES history(id) ON DELETE CASCADE,
    note_text text NOT NULL,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- Create function to update last_updated timestamp
CREATE OR REPLACE FUNCTION update_last_updated_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.last_updated = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for updating timestamp
CREATE TRIGGER update_history_last_updated
    BEFORE UPDATE ON history
    FOR EACH ROW
    EXECUTE FUNCTION update_last_updated_column();