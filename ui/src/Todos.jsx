import React, { useState, useEffect, useCallback } from 'react';
import {
    List,
    Button,
    Tag,
    Popconfirm,
    Empty,
    Spin,
    Typography,
    message,
} from 'antd';
import { DeleteOutlined } from '@ant-design/icons';

const { Text, Title } = Typography;

export default function Todos({ API_URL, refreshTrigger }) {
    const [todoList, setTodoList] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchTodos = useCallback(async () => {
        setLoading(true);

        try {
            const [todosResponse, categoriesResponse] = await Promise.all([
                fetch(`${API_URL}/todos`),
                fetch(`${API_URL}/categories`),
            ]);

            if (!todosResponse.ok) {
                throw new Error('Failed to load TODO list.');
            }

            if (!categoriesResponse.ok) {
                throw new Error('Failed to load categories.');
            }

            const [todosData, categoriesData] = await Promise.all([
                todosResponse.json(),
                categoriesResponse.json(),
            ]);

            setTodoList(todosData);
            setCategories(categoriesData);
        } catch (error) {
            message.error(error.message || 'Unable to load TODO list.');
        } finally {
            setLoading(false);
        }
    }, [API_URL]);

    useEffect(() => {
        fetchTodos();
    }, [fetchTodos, refreshTrigger]);

    async function deleteTodo(todoId) {
        try {
            const response = await fetch(`${API_URL}/todos/${todoId}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                throw new Error('Failed to delete TODO.');
            }

            message.success('TODO deleted successfully!');
            fetchTodos();
        } catch (error) {
            message.error(error.message || 'Unable to delete TODO.');
        }
    }

    function getCategoryName(categoryId) {
        const category = categories.find((item) => item.id === categoryId);

        return category ? category.name : 'Uncategorized';
    }

    return (
        <div className="todos-container">
            <Title level={4}>My TODOs</Title>

            <Spin spinning={loading}>
                {todoList.length === 0 && !loading ? (
                    <Empty description="No TODOs yet. Create one below!" />
                ) : (
                    <List
                        dataSource={todoList}
                        itemLayout="horizontal"
                        renderItem={(todo) => (
                            <List.Item
                                key={todo.id}
                                actions={[
                                    <Popconfirm
                                        key="delete"
                                        title="Delete this TODO?"
                                        description="This action cannot be undone."
                                        onConfirm={() => deleteTodo(todo.id)}
                                        okText="Delete"
                                        cancelText="Cancel"
                                    >
                                        <Button
                                            danger
                                            type="text"
                                            icon={<DeleteOutlined />}
                                        >
                                            Delete
                                        </Button>
                                    </Popconfirm>,
                                ]}
                            >
                                <List.Item.Meta
                                    title={
                                        <div>
                                            <Tag
                                                color={
                                                    todo.completed
                                                        ? 'success'
                                                        : 'processing'
                                                }
                                            >
                                                {todo.completed
                                                    ? 'Completed'
                                                    : 'In Progress'}
                                            </Tag>
                                            <Text strong>{todo.title}</Text>
                                        </div>
                                    }
                                    description={
                                        <div>
                                            <div>
                                                {todo.description ||
                                                    'No description'}
                                            </div>
                                            <div style={{ marginTop: 8 }}>
                                                <Tag
                                                    color={
                                                        todo.category_id
                                                            ? 'blue'
                                                            : 'default'
                                                    }
                                                >
                                                    {getCategoryName(
                                                        todo.category_id
                                                    )}
                                                </Tag>
                                            </div>
                                        </div>
                                    }
                                />
                            </List.Item>
                        )}
                    />
                )}
            </Spin>
        </div>
    );
}
