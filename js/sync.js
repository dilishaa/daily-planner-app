// Sync Module - Handles offline/online sync with localStorage fallback
class SyncManager {
    constructor(database, config) {
        this.db = database;
        this.config = config;
        this.isOnline = navigator.onLine;
        this.offlineQueue = this.loadOfflineQueue();
        this.localData = this.loadLocalData();
        
        // Listen for online/offline events
        window.addEventListener('online', () => this.handleOnline());
        window.addEventListener('offline', () => this.handleOffline());
        
        // Listen for service worker sync messages
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.addEventListener('message', (event) => {
                if (event.data.type === 'SYNC_REQUIRED') {
                    this.syncOfflineQueue();
                }
            });
        }
    }

    // ============================================
    // LOCAL STORAGE
    // ============================================
    loadLocalData() {
        try {
            const data = localStorage.getItem(this.config.storageKey);
            return data ? JSON.parse(data) : this.getEmptyData();
        } catch (e) {
            console.error('Error loading local data:', e);
            return this.getEmptyData();
        }
    }

    saveLocalData(data) {
        try {
            this.localData = data;
            localStorage.setItem(this.config.storageKey, JSON.stringify(data));
        } catch (e) {
            console.error('Error saving local data:', e);
        }
    }

    getEmptyData() {
        return {
            tasks: {},
            journal: {},
            goals: {},
            yearlyGoals: {},
            abstractGoals: [],
            buyList: {},
            photos: {},
            lastSync: null
        };
    }

    // ============================================
    // OFFLINE QUEUE
    // ============================================
    loadOfflineQueue() {
        try {
            const queue = localStorage.getItem(this.config.offlineQueueKey);
            return queue ? JSON.parse(queue) : [];
        } catch (e) {
            return [];
        }
    }

    saveOfflineQueue() {
        localStorage.setItem(this.config.offlineQueueKey, JSON.stringify(this.offlineQueue));
    }

    addToQueue(operation) {
        this.offlineQueue.push({
            ...operation,
            timestamp: Date.now(),
            id: crypto.randomUUID()
        });
        this.saveOfflineQueue();
    }

    // ============================================
    // ONLINE/OFFLINE HANDLERS
    // ============================================
    handleOnline() {
        console.log('App is online');
        this.isOnline = true;
        this.syncOfflineQueue();
    }

    handleOffline() {
        console.log('App is offline');
        this.isOnline = false;
    }

    // ============================================
    // SYNC OPERATIONS
    // ============================================
    async syncOfflineQueue() {
        if (!this.isOnline || this.offlineQueue.length === 0) return;

        console.log(`Syncing ${this.offlineQueue.length} offline operations...`);
        
        const failedOps = [];

        for (const op of this.offlineQueue) {
            try {
                await this.executeOperation(op);
            } catch (e) {
                console.error('Failed to sync operation:', op, e);
                failedOps.push(op);
            }
        }

        this.offlineQueue = failedOps;
        this.saveOfflineQueue();

        if (failedOps.length === 0) {
            console.log('All offline operations synced successfully');
        } else {
            console.warn(`${failedOps.length} operations failed to sync`);
        }
    }

    async executeOperation(op) {
        switch (op.type) {
            case 'ADD_TASK':
                await this.db.addTask(op.date, op.category, op.text);
                break;
            case 'UPDATE_TASK':
                await this.db.updateTask(op.taskId, op.updates);
                break;
            case 'DELETE_TASK':
                await this.db.deleteTask(op.taskId);
                break;
            case 'UPSERT_JOURNAL':
                await this.db.upsertJournalEntry(op.date, op.entryType, op.entryNumber, op.text);
                break;
            case 'UPSERT_GOAL':
                await this.db.upsertGoal(op.goalType, op.goalNumber, op.text);
                break;
            case 'UPSERT_YEARLY_GOALS':
                await this.db.upsertYearlyGoals(op.year, op.goals);
                break;
            case 'ADD_ABSTRACT_GOAL':
                await this.db.addAbstractGoal(op.text);
                break;
            case 'UPDATE_ABSTRACT_GOAL':
                await this.db.updateAbstractGoal(op.goalId, op.updates);
                break;
            case 'DELETE_ABSTRACT_GOAL':
                await this.db.deleteAbstractGoal(op.goalId);
                break;
            case 'ADD_BUY_ITEM':
                await this.db.addBuyItem(op.category, op.text, op.price);
                break;
            case 'UPDATE_BUY_ITEM':
                await this.db.updateBuyItem(op.itemId, op.updates);
                break;
            case 'DELETE_BUY_ITEM':
                await this.db.deleteBuyItem(op.itemId);
                break;
            default:
                console.warn('Unknown operation type:', op.type);
        }
    }

    // ============================================
    // FULL SYNC (download all data from server)
    // ============================================
    async fullSync() {
        if (!this.isOnline) {
            console.log('Offline - using local data');
            return this.localData;
        }

        try {
            console.log('Performing full sync...');
            const serverData = await this.db.getAllUserData();
            
            // Transform server data to local format
            const transformedData = this.transformServerToLocal(serverData);
            
            // Merge with local data (local offline changes take precedence)
            const mergedData = this.mergeData(transformedData, this.localData);
            
            // Save merged data locally
            mergedData.lastSync = Date.now();
            this.saveLocalData(mergedData);
            
            console.log('Full sync completed');
            return mergedData;
        } catch (e) {
            console.error('Full sync failed:', e);
            return this.localData;
        }
    }

    transformServerToLocal(serverData) {
        const local = this.getEmptyData();

        // Transform tasks: group by date and category
        serverData.tasks.forEach(task => {
            const dateKey = task.date;
            if (!local.tasks[dateKey]) {
                local.tasks[dateKey] = { work: [], education: [], fitness: [], other: [] };
            }
            local.tasks[dateKey][task.category].push({
                id: task.id,
                text: task.text,
                completed: task.completed
            });
        });

        // Transform journal entries: group by date
        serverData.journal.forEach(entry => {
            const dateKey = entry.date;
            if (!local.journal[dateKey]) {
                local.journal[dateKey] = {
                    highlights: ['', '', ''],
                    learnings: ['', '', ''],
                    grateful: ['', '', '']
                };
            }
            const typeMap = { highlight: 'highlights', learning: 'learnings', grateful: 'grateful' };
            const localType = typeMap[entry.entry_type];
            if (localType) {
                local.journal[dateKey][localType][entry.entry_number - 1] = entry.text;
            }
        });

        // Transform goals
        serverData.goals.forEach(goal => {
            const key = `goal-${goal.goal_type}-${goal.goal_number}`;
            local.goals[key] = goal.text;
        });

        // Transform yearly goals
        serverData.yearlyGoals.forEach(yg => {
            local.yearlyGoals[yg.year] = yg.goals;
        });

        // Transform abstract goals
        local.abstractGoals = serverData.abstractGoals.map(g => ({
            id: g.id,
            text: g.text,
            status: g.status
        }));

        // Transform buy list: group by category
        serverData.buyList.forEach(item => {
            if (!local.buyList[item.category]) {
                local.buyList[item.category] = [];
            }
            local.buyList[item.category].push({
                id: item.id,
                text: item.text,
                price: item.price,
                completed: item.completed
            });
        });

        // Transform photos: group by date
        serverData.photos.forEach(photo => {
            if (!local.photos[photo.date]) {
                local.photos[photo.date] = [];
            }
            local.photos[photo.date].push({
                id: photo.id,
                path: photo.storage_path
            });
        });

        return local;
    }

    mergeData(serverData, localData) {
        // For now, simple merge: server data takes precedence except for offline queue items
        // In production, you'd want timestamp-based conflict resolution
        return {
            ...serverData,
            // Keep local photos that haven't been synced (base64 ones)
            photos: { ...serverData.photos, ...localData.photos }
        };
    }

    // ============================================
    // DATA ACCESS METHODS (with offline support)
    // ============================================
    async getTasks(date) {
        if (this.isOnline) {
            try {
                const tasks = await this.db.getTasks(date);
                // Update local cache
                const grouped = { work: [], education: [], fitness: [], other: [] };
                tasks.forEach(t => {
                    grouped[t.category].push({ id: t.id, text: t.text, completed: t.completed });
                });
                this.localData.tasks[date] = grouped;
                this.saveLocalData(this.localData);
                return grouped;
            } catch (e) {
                console.error('Error fetching tasks:', e);
            }
        }
        return this.localData.tasks[date] || { work: [], education: [], fitness: [], other: [] };
    }

    async addTask(date, category, text) {
        // Add to local immediately
        if (!this.localData.tasks[date]) {
            this.localData.tasks[date] = { work: [], education: [], fitness: [], other: [] };
        }
        const tempId = 'temp_' + Date.now();
        this.localData.tasks[date][category].push({ id: tempId, text, completed: false });
        this.saveLocalData(this.localData);

        if (this.isOnline) {
            try {
                const task = await this.db.addTask(date, category, text);
                // Update with real ID
                const idx = this.localData.tasks[date][category].findIndex(t => t.id === tempId);
                if (idx !== -1) {
                    this.localData.tasks[date][category][idx].id = task.id;
                    this.saveLocalData(this.localData);
                }
                return task;
            } catch (e) {
                console.error('Error adding task:', e);
                this.addToQueue({ type: 'ADD_TASK', date, category, text });
            }
        } else {
            this.addToQueue({ type: 'ADD_TASK', date, category, text });
        }
    }

    async toggleTask(date, category, taskId) {
        const tasks = this.localData.tasks[date]?.[category] || [];
        const task = tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.saveLocalData(this.localData);

            if (this.isOnline) {
                try {
                    await this.db.updateTask(taskId, { completed: task.completed });
                } catch (e) {
                    this.addToQueue({ type: 'UPDATE_TASK', taskId, updates: { completed: task.completed } });
                }
            } else {
                this.addToQueue({ type: 'UPDATE_TASK', taskId, updates: { completed: task.completed } });
            }
        }
    }

    async deleteTask(date, category, taskId) {
        const tasks = this.localData.tasks[date]?.[category] || [];
        const idx = tasks.findIndex(t => t.id === taskId);
        if (idx !== -1) {
            tasks.splice(idx, 1);
            this.saveLocalData(this.localData);

            if (this.isOnline && !taskId.startsWith('temp_')) {
                try {
                    await this.db.deleteTask(taskId);
                } catch (e) {
                    this.addToQueue({ type: 'DELETE_TASK', taskId });
                }
            } else if (!taskId.startsWith('temp_')) {
                this.addToQueue({ type: 'DELETE_TASK', taskId });
            }
        }
    }

    // Similar methods for journal, goals, etc. would follow the same pattern
    getLocalData() {
        return this.localData;
    }

    updateLocalData(data) {
        this.saveLocalData(data);
    }
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SyncManager;
}
