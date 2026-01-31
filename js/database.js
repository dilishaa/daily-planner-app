// Database Layer - Handles all Supabase interactions
class Database {
    constructor(supabase) {
        this.supabase = supabase;
    }

    // ============================================
    // TASKS
    // ============================================
    async getTasks(date) {
        const { data, error } = await this.supabase
            .from('tasks')
            .select('*')
            .eq('date', date)
            .order('position');
        if (error) throw error;
        return data;
    }

    async getTasksRange(startDate, endDate) {
        const { data, error } = await this.supabase
            .from('tasks')
            .select('*')
            .gte('date', startDate)
            .lte('date', endDate)
            .order('date')
            .order('position');
        if (error) throw error;
        return data;
    }

    async addTask(date, category, text) {
        const { data, error } = await this.supabase
            .from('tasks')
            .insert({ date, category, text, completed: false })
            .select()
            .single();
        if (error) throw error;
        return data;
    }

    async updateTask(id, updates) {
        const { data, error } = await this.supabase
            .from('tasks')
            .update(updates)
            .eq('id', id)
            .select()
            .single();
        if (error) throw error;
        return data;
    }

    async deleteTask(id) {
        const { error } = await this.supabase
            .from('tasks')
            .delete()
            .eq('id', id);
        if (error) throw error;
    }

    // ============================================
    // JOURNAL ENTRIES
    // ============================================
    async getJournalEntries(date) {
        const { data, error } = await this.supabase
            .from('journal_entries')
            .select('*')
            .eq('date', date);
        if (error) throw error;
        return data;
    }

    async getJournalEntriesRange(startDate, endDate) {
        const { data, error } = await this.supabase
            .from('journal_entries')
            .select('*')
            .gte('date', startDate)
            .lte('date', endDate)
            .order('date');
        if (error) throw error;
        return data;
    }

    async upsertJournalEntry(date, entryType, entryNumber, text) {
        const { data, error } = await this.supabase
            .from('journal_entries')
            .upsert({ 
                date, 
                entry_type: entryType, 
                entry_number: entryNumber, 
                text,
                user_id: (await this.supabase.auth.getUser()).data.user.id
            }, { 
                onConflict: 'user_id,date,entry_type,entry_number' 
            })
            .select()
            .single();
        if (error) throw error;
        return data;
    }

    // ============================================
    // GOALS (Static Goals Page)
    // ============================================
    async getGoals() {
        const { data, error } = await this.supabase
            .from('goals')
            .select('*');
        if (error) throw error;
        return data;
    }

    async upsertGoal(goalType, goalNumber, text) {
        const { data, error } = await this.supabase
            .from('goals')
            .upsert({ 
                goal_type: goalType, 
                goal_number: goalNumber, 
                text,
                user_id: (await this.supabase.auth.getUser()).data.user.id
            }, { 
                onConflict: 'user_id,goal_type,goal_number' 
            })
            .select()
            .single();
        if (error) throw error;
        return data;
    }

    // ============================================
    // YEARLY GOALS
    // ============================================
    async getYearlyGoals(year) {
        const { data, error } = await this.supabase
            .from('yearly_goals')
            .select('*')
            .eq('year', year)
            .single();
        if (error && error.code !== 'PGRST116') throw error;
        return data;
    }

    async upsertYearlyGoals(year, goals) {
        const { data, error } = await this.supabase
            .from('yearly_goals')
            .upsert({ 
                year, 
                goals,
                user_id: (await this.supabase.auth.getUser()).data.user.id
            }, { 
                onConflict: 'user_id,year' 
            })
            .select()
            .single();
        if (error) throw error;
        return data;
    }

    // ============================================
    // ABSTRACT GOALS
    // ============================================
    async getAbstractGoals() {
        const { data, error } = await this.supabase
            .from('abstract_goals')
            .select('*')
            .order('position');
        if (error) throw error;
        return data;
    }

    async addAbstractGoal(text) {
        const { data, error } = await this.supabase
            .from('abstract_goals')
            .insert({ text })
            .select()
            .single();
        if (error) throw error;
        return data;
    }

    async updateAbstractGoal(id, updates) {
        const { data, error } = await this.supabase
            .from('abstract_goals')
            .update(updates)
            .eq('id', id)
            .select()
            .single();
        if (error) throw error;
        return data;
    }

    async deleteAbstractGoal(id) {
        const { error } = await this.supabase
            .from('abstract_goals')
            .delete()
            .eq('id', id);
        if (error) throw error;
    }

    // ============================================
    // BUY LIST
    // ============================================
    async getBuyList() {
        const { data, error } = await this.supabase
            .from('buy_list')
            .select('*')
            .order('category')
            .order('position');
        if (error) throw error;
        return data;
    }

    async addBuyItem(category, text, price = '') {
        const { data, error } = await this.supabase
            .from('buy_list')
            .insert({ category, text, price, completed: false })
            .select()
            .single();
        if (error) throw error;
        return data;
    }

    async updateBuyItem(id, updates) {
        const { data, error } = await this.supabase
            .from('buy_list')
            .update(updates)
            .eq('id', id)
            .select()
            .single();
        if (error) throw error;
        return data;
    }

    async deleteBuyItem(id) {
        const { error } = await this.supabase
            .from('buy_list')
            .delete()
            .eq('id', id);
        if (error) throw error;
    }

    // ============================================
    // PHOTOS
    // ============================================
    async getPhotos(date) {
        const { data, error } = await this.supabase
            .from('photos')
            .select('*')
            .eq('date', date)
            .order('created_at');
        if (error) throw error;
        return data;
    }

    async getPhotosRange(startDate, endDate) {
        const { data, error } = await this.supabase
            .from('photos')
            .select('*')
            .gte('date', startDate)
            .lte('date', endDate)
            .order('date')
            .order('created_at');
        if (error) throw error;
        return data;
    }

    async uploadPhoto(date, file) {
        const user = (await this.supabase.auth.getUser()).data.user;
        const fileName = `${user.id}/${date}/${Date.now()}_${file.name}`;
        
        // Upload to storage
        const { data: uploadData, error: uploadError } = await this.supabase.storage
            .from('photos')
            .upload(fileName, file, { cacheControl: '3600', upsert: false });
        
        if (uploadError) throw uploadError;

        // Create database record
        const { data, error } = await this.supabase
            .from('photos')
            .insert({ date, storage_path: uploadData.path })
            .select()
            .single();
        
        if (error) throw error;
        return data;
    }

    async getPhotoUrl(storagePath) {
        const { data } = await this.supabase.storage
            .from('photos')
            .createSignedUrl(storagePath, 3600); // 1 hour expiry
        return data?.signedUrl;
    }

    async deletePhoto(id, storagePath) {
        // Delete from storage
        await this.supabase.storage.from('photos').remove([storagePath]);
        
        // Delete from database
        const { error } = await this.supabase
            .from('photos')
            .delete()
            .eq('id', id);
        if (error) throw error;
    }

    // ============================================
    // BULK OPERATIONS (for sync)
    // ============================================
    async getAllUserData() {
        const [tasks, journal, goals, yearlyGoals, abstractGoals, buyList, photos] = await Promise.all([
            this.supabase.from('tasks').select('*'),
            this.supabase.from('journal_entries').select('*'),
            this.supabase.from('goals').select('*'),
            this.supabase.from('yearly_goals').select('*'),
            this.supabase.from('abstract_goals').select('*'),
            this.supabase.from('buy_list').select('*'),
            this.supabase.from('photos').select('*')
        ]);

        return {
            tasks: tasks.data || [],
            journal: journal.data || [],
            goals: goals.data || [],
            yearlyGoals: yearlyGoals.data || [],
            abstractGoals: abstractGoals.data || [],
            buyList: buyList.data || [],
            photos: photos.data || []
        };
    }
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Database;
}
