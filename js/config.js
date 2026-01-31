// Supabase Configuration
// Replace these with your actual Supabase project credentials
const SUPABASE_URL = 'https://yttstbnlkmrwpmcohyhn.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl0dHN0Ym5sa21yd3BtY29oeWhuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg5MDk4NjMsImV4cCI6MjA4NDQ4NTg2M30.1KbAEpAYGCM2eAU6Cc2JO8jP8Itj6SiXbjL731zWvDU';

// App Configuration
const APP_CONFIG = {
    appName: 'Daily Planner',
    version: '1.0.0',
    storageKey: 'dailyPlannerData',
    syncKey: 'dailyPlannerSync',
    offlineQueueKey: 'dailyPlannerOfflineQueue'
};

// Export for ES modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SUPABASE_URL, SUPABASE_ANON_KEY, APP_CONFIG };
}
