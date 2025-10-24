
import React, { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Todo } from '../types';
import Card from './ui/Card';
import ToolHeader from './ui/ToolHeader';

const TodoTool: React.FC = () => {
    const [todos, setTodos] = useState<Todo[]>([]);
    const [input, setInput] = useState('');

    useEffect(() => {
        try {
            const storedTodos = localStorage.getItem('todos');
            if (storedTodos) {
                setTodos(JSON.parse(storedTodos));
            }
        } catch (error) {
            console.error("Failed to parse todos from localStorage", error);
        }
    }, []);

    const saveTodos = (newTodos: Todo[]) => {
        setTodos(newTodos);
        localStorage.setItem('todos', JSON.stringify(newTodos));
    };

    const handleAddTodo = (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;
        const newTodos = [...todos, { id: Date.now(), text: input, completed: false }];
        saveTodos(newTodos);
        setInput('');
    };

    const toggleTodo = (id: number) => {
        const newTodos = todos.map(todo =>
            todo.id === id ? { ...todo, completed: !todo.completed } : todo
        );
        saveTodos(newTodos);
    };

    const deleteTodo = (id: number) => {
        const newTodos = todos.filter(todo => todo.id !== id);
        saveTodos(newTodos);
    };

    return (
        <div className="flex flex-col h-full p-4 md:p-6">
            <ToolHeader title="待辦事項清單" />
            <Card className="p-4 flex-1 flex flex-col overflow-hidden">
                <form onSubmit={handleAddTodo} className="flex items-center gap-4 mb-4">
                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg py-3 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        type="text"
                        placeholder="新增一個新任務..."
                    />
                    <button
                        type="submit"
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-5 rounded-lg flex items-center gap-2 transition-colors"
                    >
                        <Plus className="w-5 h-5" />
                        <span className="hidden md:inline">新增</span>
                    </button>
                </form>
                <div className="flex-1 overflow-y-auto space-y-3 pr-2">
                    {todos.map(todo => (
                        <div
                            key={todo.id}
                            className={`flex items-center justify-between p-3 rounded-lg transition-colors duration-200 ${
                                todo.completed ? 'bg-green-100 dark:bg-green-900/50' : 'bg-gray-100 dark:bg-gray-700'
                            }`}
                        >
                            <div className="flex items-center gap-3">
                                <input
                                    type="checkbox"
                                    checked={todo.completed}
                                    onChange={() => toggleTodo(todo.id)}
                                    className="h-5 w-5 rounded bg-gray-200 dark:bg-gray-600 border-gray-300 dark:border-gray-500 text-indigo-500 focus:ring-indigo-600"
                                />
                                <span className={`text-lg ${todo.completed ? 'line-through text-gray-400 dark:text-gray-500' : ''}`}>
                                    {todo.text}
                                </span>
                            </div>
                            <button onClick={() => deleteTodo(todo.id)} className="text-gray-500 dark:text-gray-400 hover:text-red-500">
                                <Trash2 className="w-5 h-5" />
                            </button>
                        </div>
                    ))}
                </div>
            </Card>
        </div>
    );
};

export default TodoTool;