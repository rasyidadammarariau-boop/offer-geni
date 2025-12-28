-- Create user_offers table to track user's offers
CREATE TABLE IF NOT EXISTS public.user_offers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  offer_id INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'rejected')),
  payout DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(user_id, offer_id)
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_user_offers_user_id ON public.user_offers(user_id);
CREATE INDEX IF NOT EXISTS idx_user_offers_status ON public.user_offers(status);
CREATE INDEX IF NOT EXISTS idx_user_offers_created_at ON public.user_offers(created_at DESC);

-- Enable RLS (Row Level Security)
ALTER TABLE public.user_offers ENABLE ROW LEVEL SECURITY;

-- Create policy: Users can only see their own offers
CREATE POLICY "Users can view their own offers"
  ON public.user_offers
  FOR SELECT
  USING (auth.uid() = user_id);

-- Create policy: Users can insert their own offers
CREATE POLICY "Users can insert their own offers"
  ON public.user_offers
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Create policy: Users can update their own offers
CREATE POLICY "Users can update their own offers"
  ON public.user_offers
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_user_offers_updated_at
  BEFORE UPDATE ON public.user_offers
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

