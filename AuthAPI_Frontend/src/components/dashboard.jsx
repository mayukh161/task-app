import { useState } from "react";
import { createTask, deleteTask, getTasks, updateTask } from "../api/tasks";
import { getUser, logout } from "../utils/auth";

export default function Dashboard() {
    const [tasks, setTasks] = useState([]);
    const [form, setForm] = useState({ title: "", description: "", status: "TO_DO" });
    const [editingId, setEditingId] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const user = getUser();

    const fetchTasks = async () => {
        try {
            const response = await getTasks();
            setTasks(response.data);
        } catch {
            setError("Failed to load tasks");
        }
    };

    if (!loading && tasks.length === 0 && !error) {
        void fetchTasks();
    }

    const handleChange = (e) => {
        setForm({...form, [e.target.name]: e.target.value });
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setSuccess("");

        try {
            if (editingId) {
                await updateTask(editingId, form);
                setSuccess("Task updated successfully");
            } else {
                await createTask(form);
                setSuccess("Task created successfully");
            }

            setForm({ title: "", description: "", status: "TO_DO" });
            setEditingId(null);
            fetchTasks();
        } catch (err) {
            setError(err.response?.data?.error || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (task) => {
        setEditingId(task.id);
        setForm({
            title: task.title,
            description: task.description,
            status: task.status,
        });
        setError("");
        setSuccess("");
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this task?")) return;
        try {
            await deleteTask(id);
            setSuccess("Task deleted successfully");
            fetchTasks();
        } catch {
            setError("Failed to delete task");
        }
    };

    const handleCancel = () => {
        setEditingId(null);
        setForm({ title: "", description: "", status: "TO_DO" });
        setError("");
        setSuccess("");
    };

    return (
        <div style={styles.container}>

            {/* Header */}
            <div style={styles.header}>
                <h2 style={styles.headerTitle}>
                    Welcome, {user?.name} 👋
                </h2>
                <div style={styles.headerRight}>
                    <span style={styles.role}>{user?.role}</span>
                    <button style={styles.logoutBtn} onClick={logout}>
                        Logout
                    </button>
                </div>
            </div>

            {/* Feedback */}
            {error && <p style={styles.error}>{error}</p>}
            {success && <p style={styles.success}>{success}</p>}

            {/* Form */}
            <div style={styles.card}>
                <h3>{editingId ? "Edit Task" : "Create Task"}</h3>
                <form onSubmit={handleSubmit}>
                    <input
                        style={styles.input}
                        type="text"
                        name="title"
                        placeholder="Title"
                        value={form.title}
                        onChange={handleChange}
                        required
                    />
                    <input
                        style={styles.input}
                        type="text"
                        name="description"
                        placeholder="Description"
                        value={form.description}
                        onChange={handleChange}
                    />
                    <select
                        style={styles.input}
                        name="status"
                        value={form.status}
                        onChange={handleChange}
                    >
                        <option value="TO_DO">TO DO</option>
                        <option value="IN_PROGRESS">IN PROGRESS</option>
                        <option value="DONE">DONE</option>
                    </select>
                    <div style={styles.formButtons}>
                        <button style={styles.button} type="submit" disabled={loading}>
                            {loading ? "Saving..." : editingId ? "Update Task" : "Create Task"}
                        </button>
                        {editingId && (
                            <button style={styles.cancelBtn} type="button" onClick={handleCancel}>
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {/* Task List */}
            <div style={styles.card}>
                <h3>My Tasks ({tasks.length})</h3>
                {tasks.length === 0 ? (
                    <p style={{ color: '#888' }}>No tasks yet. Create one above!</p>
                ) : (
                    tasks.map((task) => (
                        <div key={task.id} style={styles.taskItem}>
                            <div style={styles.taskInfo}>
                                <strong>{task.title}</strong>
                                <p style={styles.taskDesc}>{task.description}</p>
                                <span style={{
                                    ...styles.badge,
                                    backgroundColor: task.status === "DONE" ? "#22c55e" 
                                    : task.status === "IN_PROGRESS" ? "#f59e0b" : "#6366f1"
                                }}>
                                    {task.status.replace("_", " ")}
                                </span>
                            </div>
                            <div style={styles.taskActions}>
                                <button style={styles.editBtn} onClick={() => handleEdit(task)}>
                                    Edit
                                </button>
                                <button style={styles.deleteBtn} onClick={() => handleDelete(task.id)}>
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

const styles = {
        container: {
            maxWidth: "800px",
            margin: "0 auto",
            padding: "2rem",
        },
        header: {
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "1.5rem",
        },
        headerTitle: { 
            margin: 0, 
            color: '#333' 
        },
        headerRight: { 
            display: 'flex', 
            alignItems: 'center', 
            gap: '1rem' 
        },
        role: { 
            backgroundColor: '#e0e7ff', 
            color: '#4f46e5', 
            padding: '0.25rem 0.75rem', 
            borderRadius: '999px', 
            fontSize: '0.85rem' 
        },
        logoutBtn: { 
            padding: '0.5rem 1rem', 
            backgroundColor: '#ef4444', 
            color: '#fff', border: 'none', 
            borderRadius: '4px', 
            cursor: 'pointer' 
        },
        error: { 
            color: 'red', 
            marginBottom: '1rem' 
        },
        success: { 
            color: 'green', 
            marginBottom: '1rem' 
        },
        card: { 
            backgroundColor: '#fff', 
            padding: '1.5rem', 
            borderRadius: '8px', 
            boxShadow: '0 2px 10px rgba(0,0,0,0.1)', 
            marginBottom: '1.5rem' 
        },
        input: { 
            width: '100%', 
            padding: '0.75rem', 
            marginBottom: '1rem', 
            borderRadius: '4px', 
            border: '1px solid #ddd', 
            fontSize: '1rem', 
            boxSizing: 'border-box' 
        },
        formButtons: { 
            display: 'flex', 
            gap: '1rem' 
        },
        button: { 
            padding: '0.75rem 1.5rem', 
            backgroundColor: '#4f46e5', 
            color: '#fff', 
            border: 'none', 
            borderRadius: '4px', 
            fontSize: '1rem', 
            cursor: 'pointer' 
        },
        cancelBtn: { 
            padding: '0.75rem 1.5rem', 
            backgroundColor: '#9ca3af', 
            color: '#fff', 
            border: 'none', 
            borderRadius: '4px', 
            fontSize: '1rem', 
            cursor: 'pointer' 
        },
        taskItem: { 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'flex-end', 
            padding: '1rem 0', 
            borderBottom: '1px solid #f0f0f0',
            gap: '1rem'
        },
        taskInfo: { 
            flex: 1,
            minWidth: 0
        },
        taskDesc: { 
            color: '#666', 
            margin: '0.25rem 0', 
            fontSize: '0.9rem' 
        },
        badge: { 
            display: 'inline-block', 
            color: '#fff', 
            padding: '0.2rem 0.6rem', 
            borderRadius: '999px', 
            fontSize: '0.75rem' 
        },
        taskActions: { 
            display: 'flex', 
            gap: '0.5rem',
            flexShrink: 0,
            paddingTop: '0.25rem'
        },
        editBtn: { 
            padding: '0.4rem 0.8rem', 
            backgroundColor: '#f59e0b', 
            color: '#fff', 
            border: 'none', 
            borderRadius: '4px', 
            cursor: 'pointer' 
        },
        deleteBtn: { 
            padding: '0.4rem 0.8rem', 
            backgroundColor: '#ef4444', 
            color: '#fff', 
            border: 'none', 
            borderRadius: '4px', 
            cursor: 'pointer' 
        },
};
