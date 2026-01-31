// Authentication Module
class Auth {
    constructor(supabase) {
        this.supabase = supabase;
        this.user = null;
        this.onAuthChangeCallbacks = [];
    }

    // Initialize auth state listener
    init() {
        this.supabase.auth.onAuthStateChange((event, session) => {
            this.user = session?.user || null;
            this.onAuthChangeCallbacks.forEach(cb => cb(event, this.user));
        });

        // Check initial session
        this.getUser();
    }

    // Subscribe to auth changes
    onAuthChange(callback) {
        this.onAuthChangeCallbacks.push(callback);
    }

    // Get current user
    async getUser() {
        const { data: { user } } = await this.supabase.auth.getUser();
        this.user = user;
        return user;
    }

    // Get current session
    async getSession() {
        const { data: { session } } = await this.supabase.auth.getSession();
        return session;
    }

    // Sign up with email
    async signUp(email, password, metadata = {}) {
        const { data, error } = await this.supabase.auth.signUp({
            email,
            password,
            options: {
                data: metadata
            }
        });

        if (error) throw error;
        return data;
    }

    // Sign in with email
    async signIn(email, password) {
        const { data, error } = await this.supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;
        return data;
    }

    // Sign in with Google
    async signInWithGoogle() {
        const { data, error } = await this.supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: window.location.origin
            }
        });

        if (error) throw error;
        return data;
    }

    // Sign out
    async signOut() {
        const { error } = await this.supabase.auth.signOut();
        if (error) throw error;
        this.user = null;
    }

    // Reset password
    async resetPassword(email) {
        const { data, error } = await this.supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${window.location.origin}/?reset=true`
        });

        if (error) throw error;
        return data;
    }

    // Update password
    async updatePassword(newPassword) {
        const { data, error } = await this.supabase.auth.updateUser({
            password: newPassword
        });

        if (error) throw error;
        return data;
    }

    // Check if user is logged in
    isLoggedIn() {
        return !!this.user;
    }
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Auth;
}
