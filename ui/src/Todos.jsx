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
    Select,
    Input,
} from 'antd';
import { DeleteOutlined } from '@ant-design/icons';

const { Text, Title } = Typography;

export default function Todos({ API_URL, refreshTrigger }) {
    const [todoList, setTodoList] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [selectedSort, setSelectedSort] = useState('newest');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('all');
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);

    const fetchTodos = useCallback(async () => {
        setLoading(true);

        try {
            let todosUrl = `${API_URL}/todos`;

            if (selectedCategory === 'uncategorized') {
                todosUrl += '?uncategorized=true';
            } else if (selectedCategory !== 'all') {
                todosUrl += `?category_id=${encodeURIComponent(selectedCategory)}`;
            }

            const [todosResponse, categoriesResponse] = await Promise.all([
                fetch(todosUrl),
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
    }, [API_URL, selectedCategory]);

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

    function exportTodosToCSV() {
        const headers = [
            'ID',
            'Title',
            'Description',
            'Completed',
            'Category',
            'Due Date',
            'Created At',
            'Updated At',
        ];

        const escapeCSV = (value) => {
            const text = String(value ?? '');
            return `"${text.replace(/"/g, '""')}"`;
        };

        const rows = todoList.map((todo) => [
            todo.id,
            todo.title,
            todo.description,
            todo.completed ? 'Completed' : 'In Progress',
            getCategoryName(todo.category_id),
            todo.due_date,
            todo.created_at,
            todo.updated_at,
        ]);

        const csv = [headers, ...rows]
            .map((row) => row.map(escapeCSV).join(','))
            .join('\r\n');

        const blob = new Blob(['\uFEFF', csv], {
            type: 'text/csv;charset=utf-8;',
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `todos_${new Date().toISOString().slice(0, 10)}.csv`;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        message.success('TODOs exported successfully!');
    }

    function getDueDateInfo(todo) {
        if (!todo.due_date) {
            return {
                label: 'No Due Date',
                color: 'default',
            };
        }

        const [year, month, day] = todo.due_date.split('-').map(Number);
        const dueDate = new Date(year, month - 1, day);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const daysUntilDue = Math.round(
            (dueDate.getTime() - today.getTime()) / (24 * 60 * 60 * 1000)
        );

        const formattedDate = dueDate.toLocaleDateString();

        if (todo.completed) {
            return {
                label: `Due: ${formattedDate}`,
                color: 'default',
            };
        }

        if (daysUntilDue < 0) {
            return {
                label: `Overdue · ${formattedDate}`,
                color: 'error',
            };
        }

        if (daysUntilDue <= 3) {
            return {
                label: `Due Soon · ${formattedDate}`,
                color: 'warning',
            };
        }

        return {
            label: `Due: ${formattedDate}`,
            color: 'default',
        };
    }

    const sortedTodos = [...todoList].sort((a, b) => {
        if (selectedSort === 'title') {
            return (a.title || '').localeCompare(b.title || '');
        }

        const dateA = new Date(a.created_at).getTime();
        const dateB = new Date(b.created_at).getTime();

        if (selectedSort === 'oldest') {
            return dateA - dateB;
        }

        return dateB - dateA;
    });

    const filteredTodos = sortedTodos.filter((todo) => {
        const query = searchQuery.trim().toLowerCase();
        const matchesSearch =
            !query ||
            (todo.title || '').toLowerCase().includes(query) ||
            (todo.description || '').toLowerCase().includes(query);

        const matchesStatus =
            selectedStatus === 'all' ||
            (selectedStatus === 'completed' && todo.completed) ||
            (selectedStatus === 'in-progress' && !todo.completed);

        return matchesSearch && matchesStatus;
    });

    useEffect(() => {
        setCurrentPage(1);
    }, [selectedCategory, selectedSort, searchQuery, selectedStatus]);

    useEffect(() => {
        const totalPages = Math.max(
            1,
            Math.ceil(filteredTodos.length / pageSize)
        );

        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [filteredTodos.length, pageSize, currentPage]);

    return (
        <div className="todos-container">
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 12,
                    marginBottom: 16,
                }}
            >
                <Title level={4} style={{ margin: 0 }}>
                    My TODOs
                </Title>
                <Button
                    type="primary"
                    onClick={exportTodosToCSV}
                    disabled={todoList.length === 0}
                >
                    Export CSV
                </Button>
            </div>

            <div
                style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 12,
                    marginBottom: 16,
                }}
            >
                <Input
                    placeholder="Search TODOs by title or description"
                    aria-label="Search TODOs"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    allowClear
                    style={{ width: '100%', maxWidth: 300 }}
                />

                <Select
                    value={selectedCategory}
                    onChange={setSelectedCategory}
                    style={{ width: '100%', maxWidth: 300 }}
                    options={[
                        { value: 'all', label: 'All Categories' },
                        { value: 'uncategorized', label: 'Uncategorized' },
                        ...categories.map((category) => ({
                            value: String(category.id),
                            label: category.name,
                        })),
                    ]}
                />

                <Select
                    value={selectedStatus}
                    onChange={setSelectedStatus}
                    aria-label="Filter TODOs by completion status"
                    style={{ width: '100%', maxWidth: 220 }}
                    options={[
                        { value: 'all', label: 'All Statuses' },
                        { value: 'completed', label: 'Completed' },
                        { value: 'in-progress', label: 'In Progress' },
                    ]}
                />

                <Select
                    value={selectedSort}
                    onChange={setSelectedSort}
                    aria-label="Sort TODOs"
                    style={{ width: '100%', maxWidth: 220 }}
                    options={[
                        { value: 'newest', label: 'Newest First' },
                        { value: 'oldest', label: 'Oldest First' },
                        { value: 'title', label: 'Title (A–Z)' },
                    ]}
                />
            </div>

            <Spin spinning={loading}>
                {filteredTodos.length === 0 && !loading ? (
                    <Empty description="No TODOs match your search or filters." />
                ) : (
                    <List
                        dataSource={filteredTodos}
                        pagination={{
                            current: currentPage,
                            pageSize,
                            total: filteredTodos.length,
                            showSizeChanger: true,
                            pageSizeOptions: ['5', '10', '20'],
                            showTotal: (total, range) =>
                                `${range[0]}-${range[1]} of ${total} TODOs`,
                            onChange: (page, newPageSize) => {
                                setCurrentPage(page);
                                if (newPageSize !== pageSize) {
                                    setPageSize(newPageSize);
                                    setCurrentPage(1);
                                }
                            },
                        }}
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
                                                <Tag
                                                    color={
                                                        getDueDateInfo(todo)
                                                            .color
                                                    }
                                                >
                                                    {getDueDateInfo(todo).label}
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
