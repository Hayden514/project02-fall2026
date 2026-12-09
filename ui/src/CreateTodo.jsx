import React, { useState } from 'react';
import { Form, Input, Select, Button, DatePicker, message } from 'antd';

export default function CreateTodo({
    API_URL,
    categories = [],
    onTodoCreated,
}) {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    async function handleSubmit(values) {
        setLoading(true);

        try {
            const response = await fetch(`${API_URL}/todos`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: values.title.trim(),
                    description: values.description?.trim() || '',
                    completed: false,
                    category_id: values.category_id ?? null,
                    due_date: values.due_date
                        ? values.due_date.format('YYYY-MM-DD')
                        : null,
                }),
            });

            if (!response.ok) {
                const detail = await response.text();
                throw new Error(detail || 'Failed to create TODO');
            }

            form.resetFields();
            onTodoCreated?.();
            message.success('TODO created successfully!');
        } catch (error) {
            message.error(error.message || 'Unable to create TODO.');
        } finally {
            setLoading(false);
        }
    }

    const categoryOptions = categories.map((category) => ({
        label: category.name,
        value: category.id,
    }));

    return (
        <div className="form-container">
            <Form
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
                className="create-todo-form"
            >
                <div className="create-todo-row">
                    <Form.Item
                        name="title"
                        className="create-todo-title"
                        rules={[
                            {
                                required: true,
                                message: 'Please enter a title.',
                            },
                        ]}
                    >
                        <Input placeholder="Title" />
                    </Form.Item>

                    <Form.Item
                        name="description"
                        className="create-todo-description"
                    >
                        <Input placeholder="Description" />
                    </Form.Item>
                </div>

                <div className="create-todo-row">
                    <Form.Item name="category_id" className="create-todo-title">
                        <Select
                            allowClear
                            placeholder="Select Category (Optional)"
                            options={categoryOptions}
                            notFoundContent="No categories available"
                        />
                    </Form.Item>

                    <Form.Item className="create-todo-button">
                        <Button
                            type="primary"
                            htmlType="submit"
                            block
                            loading={loading}
                        >
                            Create TODO
                        </Button>
                    </Form.Item>
                </div>

                <div className="create-todo-row">
                    <Form.Item name="due_date" className="create-todo-title">
                        <DatePicker
                            style={{ width: '100%' }}
                            format="YYYY-MM-DD"
                            placeholder="Due Date (Optional)"
                        />
                    </Form.Item>
                </div>
            </Form>

            <div className="side-note">
                The todo list will automatically update after creating a new
                todo!
            </div>
        </div>
    );
}
