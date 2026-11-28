import React, { useState, useEffect } from 'react';
import {
    List,
    Button,
    Modal,
    Form,
    Input,
    Popconfirm,
    Empty,
    Spin,
    Typography,
    Space,
    message,
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

export default function Categories({ API_URL, onCategoriesChanged }) {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [form] = Form.useForm();

    async function fetchCategories() {
        setLoading(true);

        try {
            const response = await fetch(`${API_URL}/categories`);

            if (!response.ok) {
                throw new Error('Failed to load categories.');
            }

            const data = await response.json();
            setCategories(data);
        } catch (error) {
            message.error(error.message || 'Unable to load categories.');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchCategories();
    }, [API_URL]);

    function openCreateModal() {
        setEditingCategory(null);
        form.resetFields();
        setModalOpen(true);
    }

    function openEditModal(category) {
        setEditingCategory(category);
        form.setFieldsValue({
            name: category.name,
            description: category.description || '',
        });
        setModalOpen(true);
    }

    async function handleSubmit(values) {
        setSaving(true);

        try {
            const isEditing = editingCategory !== null;
            const url = isEditing
                ? `${API_URL}/categories/${editingCategory.id}`
                : `${API_URL}/categories`;

            const response = await fetch(url, {
                method: isEditing ? 'PATCH' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: values.name.trim(),
                    description: values.description?.trim() || null,
                }),
            });

            if (!response.ok) {
                const detail = await response.text();
                throw new Error(detail || 'Failed to save category.');
            }

            message.success(
                isEditing
                    ? 'Category updated successfully!'
                    : 'Category created successfully!'
            );

            setModalOpen(false);
            form.resetFields();
            setEditingCategory(null);

            await fetchCategories();
            onCategoriesChanged?.();
        } catch (error) {
            message.error(error.message || 'Unable to save category.');
        } finally {
            setSaving(false);
        }
    }

    async function deleteCategory(categoryId) {
        try {
            const response = await fetch(
                `${API_URL}/categories/${categoryId}`,
                { method: 'DELETE' }
            );

            if (!response.ok) {
                throw new Error('Failed to delete category.');
            }

            message.success(
                'Category deleted. Its TODOs have been kept uncategorized.'
            );

            await fetchCategories();
            onCategoriesChanged?.();
        } catch (error) {
            message.error(error.message || 'Unable to delete category.');
        }
    }

    return (
        <div className="categories-container">
            <Space
                align="center"
                style={{
                    width: '100%',
                    justifyContent: 'space-between',
                    marginBottom: 16,
                }}
            >
                <Title level={4} style={{ margin: 0 }}>
                    Categories
                </Title>

                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={openCreateModal}
                >
                    Add Category
                </Button>
            </Space>

            <Spin spinning={loading}>
                {categories.length === 0 && !loading ? (
                    <Empty description="No categories yet. Add one above!" />
                ) : (
                    <List
                        dataSource={categories}
                        renderItem={(category) => (
                            <List.Item
                                key={category.id}
                                actions={[
                                    <Button
                                        key="edit"
                                        type="text"
                                        icon={<EditOutlined />}
                                        onClick={() => openEditModal(category)}
                                    >
                                        Edit
                                    </Button>,
                                    <Popconfirm
                                        key="delete"
                                        title="Delete this category?"
                                        description="Associated TODOs will be kept without a category."
                                        onConfirm={() =>
                                            deleteCategory(category.id)
                                        }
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
                                    title={<Text strong>{category.name}</Text>}
                                    description={
                                        category.description || 'No description'
                                    }
                                />
                            </List.Item>
                        )}
                    />
                )}
            </Spin>

            <Modal
                title={editingCategory ? 'Edit Category' : 'Create Category'}
                open={modalOpen}
                onCancel={() => {
                    setModalOpen(false);
                    form.resetFields();
                    setEditingCategory(null);
                }}
                onOk={() => form.submit()}
                confirmLoading={saving}
                okText={editingCategory ? 'Save Changes' : 'Create'}
                cancelText="Cancel"
                destroyOnHidden
            >
                <Form form={form} layout="vertical" onFinish={handleSubmit}>
                    <Form.Item
                        name="name"
                        label="Category Name"
                        rules={[
                            {
                                required: true,
                                whitespace: true,
                                message: 'Please enter a category name.',
                            },
                        ]}
                    >
                        <Input placeholder="e.g. School, Work, Personal" />
                    </Form.Item>

                    <Form.Item name="description" label="Description">
                        <Input.TextArea
                            placeholder="Describe this category (optional)"
                            rows={3}
                        />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
}
