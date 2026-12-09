import React, { useState, useEffect } from 'react';
import { Layout, Typography, Card, message } from 'antd';
import './globals.css';
import Todos from './Todos';
import CreateTodo from './CreateTodo';
import Categories from './Categories';
import Statistics from './Statistics';

const { Header, Content } = Layout;
const { Title } = Typography;

// Use environment variable for API URL, default to localhost for development
// In production (Railway), this will be empty string since frontend and backend are same origin
// Check if VITE_API_URL is explicitly set (even if empty string), otherwise use localhost
const API_URL =
    import.meta.env.VITE_API_URL !== undefined
        ? import.meta.env.VITE_API_URL
        : 'http://localhost:8000';

export default function App() {
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [categories, setCategories] = useState([]);
    const [categoryRefreshTrigger, setCategoryRefreshTrigger] = useState(0);

    function refreshTodos() {
        setRefreshTrigger((prev) => prev + 1);
    }

    function refreshCategories() {
        setCategoryRefreshTrigger((prev) => prev + 1);
        refreshTodos();
    }

    useEffect(() => {
        async function fetchCategories() {
            try {
                const response = await fetch(`${API_URL}/categories`);

                if (!response.ok) {
                    throw new Error('Failed to load categories.');
                }

                const data = await response.json();
                setCategories(data);
            } catch (error) {
                message.error(error.message || 'Unable to load categories.');
            }
        }

        fetchCategories();
    }, [categoryRefreshTrigger]);

    return (
        <Layout className="app-layout">
            <Header className="app-header">
                <Title level={2} className="app-title">
                    TODO List
                </Title>
            </Header>

            <Content className="app-content">
                <Statistics API_URL={API_URL} refreshTrigger={refreshTrigger} />

                <Card className="app-card">
                    <Todos API_URL={API_URL} refreshTrigger={refreshTrigger} />
                </Card>

                <Card className="app-card">
                    <Categories
                        API_URL={API_URL}
                        onCategoriesChanged={refreshCategories}
                    />
                </Card>

                <Card className="app-card">
                    <CreateTodo
                        API_URL={API_URL}
                        categories={categories}
                        onTodoCreated={refreshTodos}
                    />
                </Card>
            </Content>
        </Layout>
    );
}
