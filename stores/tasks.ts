import { defineStore } from 'pinia';
import { toast } from 'vue-sonner';
import api from '../utils/api';
import { getLocalTodayStr } from '../utils/date';

export interface Task {
    id?: number;
    title: string;
    category?: string;
    duration_minutes: number;
    durationMinutes?: number;
    deadline?: string;
    auto_distribute?: boolean;
    autoDistribute?: boolean;
    description?: string;
    status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
    budget?: number;
    finalCost?: number;
    priority?: 'high' | 'medium' | 'low';
    projectId?: number | null;
    goalId?: number | null;
    dependsOnTaskId?: number | null;
    createdAt?: string;
    updatedAt?: string;
    blocks?: any[];
}

const normalizeTask = (t: any): Task => {
    const durationMinutes = Number(t.durationMinutes ?? t.duration_minutes ?? 30);
    const autoDistribute = Boolean(t.autoDistribute ?? t.auto_distribute ?? false);
    return {
        ...t,
        durationMinutes,
        duration_minutes: durationMinutes,
        autoDistribute,
        auto_distribute: autoDistribute,
        finalCost: Number(t.finalCost ?? 0),
        budget: Number(t.budget ?? 0),
    };
};

export interface Project {
    id?: number;
    name: string;
    description?: string;
    color?: string;
    status: 'active' | 'completed' | 'archived';
    tasks?: Task[];
}

export interface Goal {
    id?: number;
    name: string;
    description?: string | null;
    domain?: 'work' | 'life';
    targetValue?: number | null;
    currentValue?: number;
    unit?: string | null;
    deadline?: string | null;
    status: 'active' | 'achieved' | 'abandoned';
    tasks?: Task[];
    habits?: Habit[];
}

export interface Habit {
    id?: number;
    name: string;
    description?: string;
    frequency: 'daily' | 'weekly' | 'custom' | 'DAILY' | 'WEEKLY' | 'CUSTOM';
    domain?: 'work' | 'life';
    targetValue?: number;
    unit?: string | null;
    status?: 'active' | 'archived';
    goalId?: number | null;
    logs?: HabitLog[];
}

export interface HabitLog {
    id?: number;
    habitId: number;
    completedAt?: string;
    date?: string;
    status?: string;
    value?: number;
}

export interface DailyCheckin {
    id?: number;
    date: string;
    sleepHours?: number | null;
    mood?: 'soleado' | 'despejado' | 'nublado' | 'lluvia' | 'tormenta' | null;
    energy?: number | null;
    notes?: string | null;
}

export interface LifeScores {
    cuerpo: number;
    mente: number;
    familia: number;
    pareja: number;
    amigos: number;
    trabajo: number;
    dinero: number;
    descanso: number;
}

export interface LifeAssessment {
    id?: number;
    date: string;
    scores: LifeScores;
    average?: number;
    notes?: string | null;
    createdAt?: string;
}

export interface VaultDocument {
    id?: number;
    title: string;
    category: 'vehiculo' | 'contrato' | 'finanzas' | 'garantia' | 'personal' | 'salud';
    fileKey?: string | null;
    fileName?: string | null;
    mimeType?: string | null;
    fileSizeBytes?: number | null;
    externalUrl?: string | null;
    expiresAt?: string | null;
    vehicleId?: number | null;
    notes?: string | null;
    tags?: string[];
    daysUntilExpiry?: number | null;
    createdAt?: string;
    updatedAt?: string;
}

export interface BodyLog {
    id?: number;
    date: string;
    weightKg?: number | null;
    bodyFatPct?: number | null;
    workoutDone?: boolean;
    workoutName?: string | null;
    workoutMinutes?: number | null;
    notes?: string | null;
}

let pendingOps = 0;

function trackLoading(store: { loading: boolean }, delta: number) {
    pendingOps = Math.max(0, pendingOps + delta);
    store.loading = pendingOps > 0;
}

export const useTaskStore = defineStore('tasks', {
    state: () => ({
        tasks: [] as Task[],
        projects: [] as Project[],
        goals: [] as Goal[],
        habits: [] as Habit[],
        checkins: [] as DailyCheckin[],
        lifeAssessments: [] as LifeAssessment[],
        vaultDocuments: [] as VaultDocument[],
        bodyLogs: [] as BodyLog[],
        loading: false,
        error: null as string | null
    }),
    actions: {
        async fetchTasks() {
            trackLoading(this, 1);
            try {
                const res = await api.get('/tasks');
                if (res.data.success) {
                    this.tasks = res.data.data.map(normalizeTask);
                }
            } catch (err: any) {
                console.error("Error fetching tasks:", err);
                toast.error(err.response?.data?.message || "Error al cargar las tareas");
            } finally {
                trackLoading(this, -1);
            }
        },

        async addTask(newTask: Task) {
            // Optimistic update
            const tempId = Date.now();
            this.tasks.unshift(normalizeTask({ ...newTask, id: tempId }));

            try {
                const payload: any = {
                    ...newTask,
                    duration_minutes: newTask.duration_minutes ?? newTask.durationMinutes,
                    auto_distribute: newTask.auto_distribute ?? newTask.autoDistribute,
                };
                delete payload.durationMinutes;
                delete payload.autoDistribute;

                const res = await api.post('/tasks', payload);
                if (res.data.success) {
                    const created = res.data.data;
                    const idx = this.tasks.findIndex(t => t.id === tempId);
                    if (created && created.id) {
                        const normalized = normalizeTask(created);
                        if (idx !== -1) this.tasks[idx] = normalized;
                        else this.tasks.unshift(normalized);
                    } else {
                        await this.fetchTasks();
                    }
                    return true;
                } else {
                    this.tasks = this.tasks.filter(t => t.id !== tempId);
                    toast.error(res.data.message || "Error al crear la tarea");
                    return false;
                }
            } catch (err: any) {
                console.error("Error adding task:", err);
                this.tasks = this.tasks.filter(t => t.id !== tempId);
                toast.error(err.response?.data?.message || "No se pudo crear la tarea");
                return false;
            }
        },

        async updateTask(id: number, updates: Partial<Task>) {
            try {
                const payload: any = { ...updates };
                if (payload.durationMinutes !== undefined && payload.duration_minutes === undefined) {
                    payload.duration_minutes = payload.durationMinutes;
                }
                if (payload.autoDistribute !== undefined && payload.auto_distribute === undefined) {
                    payload.auto_distribute = payload.autoDistribute;
                }
                delete payload.durationMinutes;
                delete payload.autoDistribute;

                const res = await api.put(`/tasks/${id}`, payload);
                if (res.data.success) {
                    const updated = res.data.data;
                    const idx = this.tasks.findIndex(t => t.id === id);
                    if (updated && idx !== -1) {
                        const existing = this.tasks[idx];
                        this.tasks[idx] = normalizeTask({
                            ...existing,
                            ...updated,
                            blocks: updated.blocks ?? existing.blocks,
                        });
                    } else {
                        await this.fetchTasks();
                    }
                    return true;
                }
                toast.error(res.data.message || "Error al actualizar la tarea");
                return false;
            } catch (err: any) {
                console.error("Error updating task:", err);
                toast.error(err.response?.data?.message || "No se pudo actualizar la tarea");
                return false;
            }
        },

        async deleteTask(id: number) {
            try {
                const res = await api.delete(`/tasks/${id}`);
                if (res.data.success) {
                    this.tasks = this.tasks.filter(t => t.id !== id);
                }
            } catch (err: any) {
                console.error("Error deleting task:", err);
                toast.error(err.response?.data?.message || "Error al eliminar la tarea");
            }
        },

        // --- Projects ---
        async fetchProjects() {
            trackLoading(this, 1);
            try {
                const res = await api.get('/projects');
                if (res.data.success) {
                    this.projects = res.data.data;
                }
            } catch (err) {
                console.error("Error fetching projects:", err);
            } finally {
                trackLoading(this, -1);
            }
        },

        async addProject(newProject: Project) {
            const tempId = Date.now();
            this.projects.push({ ...newProject, id: tempId, tasks: [] });

            try {
                const res = await api.post('/projects', newProject);
                if (res.data.success) {
                    await this.fetchProjects();
                    return true;
                } else {
                    this.projects = this.projects.filter(p => p.id !== tempId);
                    return false;
                }
            } catch (err) {
                console.error("Error adding project:", err);
                this.projects = this.projects.filter(p => p.id !== tempId);
                return false;
            }
        },

        async updateProject(id: number, updates: Partial<Project>) {
            try {
                const res = await api.put(`/projects/${id}`, updates);
                if (res.data.success) {
                    await this.fetchProjects();
                }
            } catch (err) {
                console.error("Error updating project:", err);
            }
        },

        async deleteProject(id: number) {
            try {
                const res = await api.delete(`/projects/${id}`);
                if (res.data.success) {
                    this.projects = this.projects.filter(p => p.id !== id);
                }
            } catch (err) {
                console.error("Error deleting project:", err);
            }
        },

        async reorderProjects(projectIds: number[]) {
            try {
                const res = await api.post('/projects/reorder', { projectIds });
                if (!res.data.success) {
                    toast.error(res.data.message || "Error al reordenar proyectos");
                }
            } catch (err) {
                console.error("Error reordering projects:", err);
            }
        },

        // --- Goals ---
        async fetchGoals() {
            trackLoading(this, 1);
            try {
                const res = await api.get('/goals');
                if (res.data.success) {
                    this.goals = res.data.data;
                }
            } catch (err: any) {
                console.error("Error fetching goals:", err);
                toast.error(err.response?.data?.message || "Error al cargar las metas");
            } finally {
                trackLoading(this, -1);
            }
        },

        async addGoal(newGoal: Pick<Goal, 'name' | 'description' | 'deadline' | 'status' | 'domain' | 'targetValue' | 'currentValue' | 'unit'>) {
            try {
                const res = await api.post('/goals', newGoal);
                if (res.data.success) {
                    toast.success('Meta creada correctamente');
                    await this.fetchGoals();
                    return true;
                }
                toast.error(res.data.message || "No se pudo crear la meta");
                return false;
            } catch (err: any) {
                console.error("Error adding goal:", err);
                toast.error(err.response?.data?.message || "No se pudo crear la meta");
                return false;
            }
        },

        async updateGoal(id: number, updates: Partial<Pick<Goal, 'name' | 'description' | 'deadline' | 'status' | 'domain' | 'targetValue' | 'currentValue' | 'unit'>>) {
            try {
                const res = await api.put(`/goals/${id}`, updates);
                if (res.data.success) {
                    toast.success('Meta actualizada');
                    await this.fetchGoals();
                    return true;
                }
                toast.error(res.data.message || "No se pudo actualizar la meta");
                return false;
            } catch (err: any) {
                console.error("Error updating goal:", err);
                toast.error(err.response?.data?.message || "No se pudo actualizar la meta");
                return false;
            }
        },

        async deleteGoal(id: number) {
            try {
                const res = await api.delete(`/goals/${id}`);
                if (res.data.success) {
                    this.goals = this.goals.filter(g => g.id !== id);
                    toast.success('Meta eliminada');
                    return true;
                }
                toast.error(res.data.message || "Error al eliminar la meta");
                return false;
            } catch (err: any) {
                console.error("Error deleting goal:", err);
                toast.error(err.response?.data?.message || "Error al eliminar la meta");
                return false;
            }
        },

        // --- Habits ---
        async fetchHabits(range?: 'month' | 'year') {
            trackLoading(this, 1);
            try {
                const url = range === 'year' ? '/habits?range=year' : '/habits';
                const res = await api.get(url);
                if (res.data.success) {
                    this.habits = res.data.data;
                }
            } catch (err) {
                console.error("Error fetching habits:", err);
            } finally {
                trackLoading(this, -1);
            }
        },

        async addHabit(newHabit: Habit) {
            try {
                const payload = {
                    ...newHabit,
                    frequency: newHabit.frequency ? String(newHabit.frequency).toUpperCase() : 'DAILY',
                    targetValue: Number(newHabit.targetValue ?? 1) || 1,
                };
                const res = await api.post('/habits', payload);
                if (res.data.success) {
                    await this.fetchHabits();
                    return true;
                }
                toast.error(res.data.message || 'No se pudo crear el hábito');
                return false;
            } catch (err: any) {
                console.error("Error adding habit:", err);
                toast.error(err.response?.data?.message || 'No se pudo crear el hábito');
                return false;
            }
        },

        async logHabitDelta(habitId: number, delta: number, dateStr?: string) {
            const localDateStr = dateStr || getLocalTodayStr();
            try {
                const res = await api.post(`/habits/${habitId}/log`, {
                    date: localDateStr,
                    delta
                });
                if (res.data.success) {
                    await this.fetchHabits();
                    return res.data.data;
                }
                return null;
            } catch (err: any) {
                console.error("Error logging habit delta:", err);
                toast.error(err.response?.data?.message || 'Error al registrar avance del hábito');
                return null;
            }
        },

        async logHabit(habitId: number) {
            const localDateStr = getLocalTodayStr();

            // Optimistic update
            const habit = this.habits.find(h => h.id === habitId);
            let tempLog: HabitLog | null = null;
            if (habit) {
                if (!habit.logs) habit.logs = [];
                tempLog = { id: Date.now(), habitId, completedAt: localDateStr + 'T12:00:00.000Z' };
                habit.logs.push(tempLog);
            }
            try {
                const res = await api.post(`/habits/${habitId}/log`, {
                    date: localDateStr,
                    status: 'completed'
                });
                if (res.data.success) {
                    await this.fetchHabits();
                    return true;
                } else {
                    if (habit?.logs && tempLog) habit.logs = habit.logs.filter(l => l.id !== tempLog!.id);
                    return false;
                }
            } catch (err) {
                console.error("Error logging habit:", err);
                if (habit?.logs && tempLog) habit.logs = habit.logs.filter(l => l.id !== tempLog!.id);
                return false;
            }
        },

        async unlogHabit(habitId: number) {
            const localDateStr = getLocalTodayStr();

            const habit = this.habits.find(h => h.id === habitId);
            const originalLogs = habit?.logs ? [...habit.logs] : [];
            if (habit && habit.logs) {
                habit.logs = habit.logs.filter(l => {
                    const d = l.completedAt ? l.completedAt.split('T')[0] : (l as any).date ? (l as any).date.split('T')[0] : '';
                    return d !== localDateStr;
                });
            }

            try {
                const res = await api.delete(`/habits/${habitId}/log?date=${encodeURIComponent(localDateStr)}`);
                if (res.data.success) {
                    await this.fetchHabits();
                    return true;
                } else {
                    if (habit) habit.logs = originalLogs;
                    return false;
                }
            } catch (err) {
                console.error("Error unlogging habit:", err);
                if (habit) habit.logs = originalLogs;
                return false;
            }
        },

        async updateHabit(id: number, updates: Partial<Habit>) {
            try {
                const res = await api.put(`/habits/${id}`, updates);
                if (res.data.success) {
                    await this.fetchHabits();
                }
            } catch (err) {
                console.error("Error updating habit:", err);
            }
        },

        async deleteHabit(id: number) {
            try {
                const res = await api.delete(`/habits/${id}`);
                if (res.data.success) {
                    this.habits = this.habits.filter(h => h.id !== id);
                }
            } catch (err) {
                console.error("Error deleting habit:", err);
            }
        },

        // --- Task Blocks (Timeline) ---
        async createTaskBlock(taskId: number, start: string, end: string) {
            try {
                const res = await api.post(`/tasks/${taskId}/blocks`, { start, end });
                if (res.data.success && res.data.data) {
                    const task = this.tasks.find(t => t.id === taskId);
                    if (task) {
                        if (!task.blocks) task.blocks = [];
                        task.blocks.push(res.data.data);
                    }
                    return res.data.data;
                }
                toast.error(res.data.message || 'No se pudo agendar el bloque');
                return null;
            } catch (err: any) {
                console.error("Error creating task block:", err);
                toast.error(err.response?.data?.message || 'No se pudo agendar el bloque');
                return null;
            }
        },

        async moveTaskBlock(blockId: number, start: string, end: string, cascadeFollowers = true) {
            try {
                const res = await api.patch(`/tasks/blocks/${blockId}`, { start, end, cascadeFollowers });
                if (res.data.success && res.data.data) {
                    const { updatedBlocks, followersMovedCount, previousBlocks } = res.data.data;
                    for (const ub of updatedBlocks || []) {
                        const task = this.tasks.find(t => t.id === ub.taskId);
                        const block = task?.blocks?.find((b: any) => b.id === ub.id);
                        if (block) {
                            block.start = ub.start;
                            block.end = ub.end;
                        }
                    }
                    return { followersMovedCount: Number(followersMovedCount || 0), previousBlocks: previousBlocks || [] };
                }
                toast.error(res.data.message || 'No se pudo mover el bloque');
                return null;
            } catch (err: any) {
                console.error("Error moving task block:", err);
                toast.error(err.response?.data?.message || 'No se pudo mover el bloque');
                return null;
            }
        },

        async restoreTaskBlocks(blocks: Array<{ id: number; start: string; end: string }>) {
            try {
                const res = await api.post('/tasks/blocks/restore', { blocks });
                if (res.data.success) {
                    await this.fetchTasks();
                    return true;
                }
                toast.error(res.data.message || 'No se pudieron restaurar los bloques');
                return false;
            } catch (err: any) {
                console.error("Error restoring task blocks:", err);
                toast.error(err.response?.data?.message || 'No se pudieron restaurar los bloques');
                return false;
            }
        },

        // --- Daily Check-ins ---
        async fetchCheckins(days = 30) {
            try {
                const res = await api.get(`/checkins?days=${days}`);
                if (res.data.success) {
                    this.checkins = res.data.data || [];
                }
            } catch (err) {
                console.error("Error fetching checkins:", err);
            }
        },

        async saveTodayCheckin(payload: Partial<DailyCheckin>) {
            try {
                const res = await api.put('/checkins/today', payload);
                if (res.data.success && res.data.data) {
                    const saved = res.data.data as DailyCheckin;
                    const idx = this.checkins.findIndex(c => c.date === saved.date);
                    if (idx !== -1) this.checkins[idx] = saved;
                    else this.checkins.unshift(saved);
                    return saved;
                }
                return null;
            } catch (err: any) {
                console.error("Error saving checkin:", err);
                toast.error(err.response?.data?.message || 'No se pudo guardar el check-in');
                return null;
            }
        },

        // --- Life Assessments (Rueda de la Vida) ---
        async fetchLifeAssessments() {
            try {
                const res = await api.get('/life-assessments');
                if (res.data.success) {
                    this.lifeAssessments = res.data.data || [];
                }
            } catch (err) {
                console.error("Error fetching life assessments:", err);
            }
        },

        async saveLifeAssessment(payload: { date?: string; scores: LifeScores; notes?: string | null }) {
            try {
                const res = await api.post('/life-assessments', payload);
                if (res.data.success && res.data.data) {
                    await this.fetchLifeAssessments();
                    toast.success('Evaluación de vida guardada');
                    return res.data.data as LifeAssessment;
                }
                toast.error(res.data.message || 'No se pudo guardar la evaluación');
                return null;
            } catch (err: any) {
                console.error("Error saving life assessment:", err);
                toast.error(err.response?.data?.message || 'No se pudo guardar la evaluación');
                return null;
            }
        },

        // --- Vault Documents (R2 private) ---
        async fetchVaultDocuments() {
            try {
                const res = await api.get('/vault');
                if (res.data.success) {
                    this.vaultDocuments = res.data.data || [];
                }
            } catch (err) {
                console.error("Error fetching vault documents:", err);
            }
        },

        async uploadVaultFile(file: File, onProgress?: (pct: number) => void): Promise<{ fileKey: string; fileName: string; mimeType: string; fileSizeBytes: number }> {
            const contentType = file.type || 'application/pdf';
            const presignRes = await api.post('/vault/presign', {
                fileName: file.name,
                contentType,
                size: file.size,
            });
            if (!presignRes.data?.success) {
                throw new Error(presignRes.data?.message || 'No se pudo obtener URL de subida');
            }
            const { uploadUrl, fileKey } = presignRes.data.data as { uploadUrl: string; fileKey: string };

            await new Promise<void>((resolve, reject) => {
                const xhr = new XMLHttpRequest();
                xhr.open('PUT', uploadUrl);
                xhr.setRequestHeader('Content-Type', contentType);
                xhr.upload.onprogress = (e) => {
                    if (e.lengthComputable && onProgress) {
                        onProgress(Math.round((e.loaded / e.total) * 100));
                    }
                };
                xhr.onload = () => {
                    if (xhr.status >= 200 && xhr.status < 300) resolve();
                    else reject(new Error(`Error subiendo archivo (HTTP ${xhr.status})`));
                };
                xhr.onerror = () => reject(new Error('Error de red al subir el archivo'));
                xhr.send(file);
            });

            return { fileKey, fileName: file.name, mimeType: contentType, fileSizeBytes: file.size };
        },

        async createVaultDocument(payload: Partial<VaultDocument>) {
            try {
                const res = await api.post('/vault', payload);
                if (res.data.success && res.data.data) {
                    this.vaultDocuments.unshift(res.data.data);
                    toast.success('Documento guardado en Bóveda');
                    return res.data.data as VaultDocument;
                }
                toast.error(res.data.message || 'No se pudo guardar el documento');
                return null;
            } catch (err: any) {
                toast.error(err.response?.data?.message || 'No se pudo guardar el documento');
                return null;
            }
        },

        async updateVaultDocument(id: number, payload: Partial<VaultDocument>) {
            try {
                const res = await api.put(`/vault/${id}`, payload);
                if (res.data.success && res.data.data) {
                    const idx = this.vaultDocuments.findIndex(d => d.id === id);
                    if (idx !== -1) this.vaultDocuments[idx] = res.data.data;
                    toast.success('Documento actualizado');
                    return res.data.data as VaultDocument;
                }
                toast.error(res.data.message || 'No se pudo actualizar el documento');
                return null;
            } catch (err: any) {
                toast.error(err.response?.data?.message || 'No se pudo actualizar el documento');
                return null;
            }
        },

        async deleteVaultDocument(id: number) {
            try {
                const res = await api.delete(`/vault/${id}`);
                if (res.data.success) {
                    this.vaultDocuments = this.vaultDocuments.filter(d => d.id !== id);
                    toast.success('Documento eliminado');
                    return true;
                }
                return false;
            } catch (err: any) {
                toast.error(err.response?.data?.message || 'No se pudo eliminar el documento');
                return false;
            }
        },

        async openVaultDocument(id: number) {
            try {
                const res = await api.get(`/vault/${id}/download`);
                if (res.data.success && res.data.data?.url && typeof window !== 'undefined') {
                    window.open(res.data.data.url, '_blank', 'noopener,noreferrer');
                    return true;
                }
                toast.error('Este documento no tiene archivo ni enlace');
                return false;
            } catch (err: any) {
                toast.error(err.response?.data?.message || 'No se pudo abrir el documento');
                return false;
            }
        },

        // --- Body Logs (Cuerpo & Entrenamiento) ---
        async fetchBodyLogs(days = 60) {
            try {
                const res = await api.get(`/body-logs?days=${days}`);
                if (res.data.success) {
                    this.bodyLogs = res.data.data || [];
                }
            } catch (err) {
                console.error("Error fetching body logs:", err);
            }
        },

        async saveTodayBodyLog(payload: Partial<BodyLog>) {
            try {
                const res = await api.put('/body-logs/today', payload);
                if (res.data.success && res.data.data) {
                    const saved = res.data.data as BodyLog;
                    const idx = this.bodyLogs.findIndex(b => b.date === saved.date);
                    if (idx !== -1) this.bodyLogs[idx] = saved;
                    else {
                        this.bodyLogs.push(saved);
                        this.bodyLogs.sort((a, b) => a.date.localeCompare(b.date));
                    }
                    toast.success('Registro corporal guardado');
                    return saved;
                }
                return null;
            } catch (err: any) {
                toast.error(err.response?.data?.message || 'No se pudo guardar el registro corporal');
                return null;
            }
        },

        // --- Roulette ---
        async spinRoulette(projectIds?: number[]) {
            trackLoading(this, 1);
            try {
                const res = await api.post('/roulette/spin', { projectIds });
                if (res.data.success && res.data.data) {
                    return res.data.data;
                }
                return null;
            } catch (err) {
                console.error("Error spinning roulette:", err);
                return null;
            } finally {
                trackLoading(this, -1);
            }
        }
    }
});
