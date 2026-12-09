import React, { useEffect, useState } from 'react';
import {
    Alert,
    Card,
    Col,
    Empty,
    Progress,
    Row,
    Spin,
    Statistic,
    Typography,
    message,
} from 'antd';

const { Title, Text } = Typography;

export default function Statistics({ API_URL, refreshTrigger }) {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;

        async function fetchStatistics() {
            setLoading(true);
            setError('');

            try {
                const response = await fetch(`${API_URL}/statistics`);

                if (!response.ok) {
                    throw new Error('Failed to load statistics.');
                }

                const data = await response.json();

                if (active) {
                    setStats(data);
                }
            } catch (err) {
                if (active) {
                    setError(err.message || 'Unable to load statistics.');
                    message.error('Unable to load TODO statistics.');
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        fetchStatistics();

        return () => {
            active = false;
        };
    }, [API_URL, refreshTrigger]);

    return (
        <Card className="app-card statistics-card">
            <Title level={4}>TODO Statistics</Title>

            {loading && !stats ? (
                <div style={{ textAlign: 'center', padding: 32 }}>
                    <Spin size="large" />
                </div>
            ) : error && !stats ? (
                <Alert
                    type="error"
                    showIcon
                    message="Statistics unavailable"
                    description={error}
                />
            ) : !stats ? (
                <Empty description="No statistics available" />
            ) : (
                <>
                    <Row gutter={[16, 16]}>
                        <Col xs={12} sm={12} md={6}>
                            <Card size="small">
                                <Statistic
                                    title="Total Todos"
                                    value={stats.total}
                                />
                            </Card>
                        </Col>

                        <Col xs={12} sm={12} md={6}>
                            <Card size="small">
                                <Statistic
                                    title="Completed"
                                    value={stats.completed}
                                    valueStyle={{ color: '#16a34a' }}
                                />
                            </Card>
                        </Col>

                        <Col xs={12} sm={12} md={6}>
                            <Card size="small">
                                <Statistic
                                    title="Incomplete"
                                    value={stats.incomplete}
                                    valueStyle={{ color: '#d97706' }}
                                />
                            </Card>
                        </Col>

                        <Col xs={12} sm={12} md={6}>
                            <Card size="small">
                                <Statistic
                                    title="Created This Week"
                                    value={stats.created_this_week}
                                />
                            </Card>
                        </Col>
                    </Row>

                    <div style={{ marginTop: 24 }}>
                        <Text strong>Completion Rate</Text>
                        <Progress
                            percent={stats.completion_rate}
                            status="active"
                            format={(percent) => `${percent}%`}
                        />
                    </div>

                    {loading && (
                        <div style={{ marginTop: 8 }}>
                            <Spin size="small" />{' '}
                            <Text type="secondary">Updating statistics...</Text>
                        </div>
                    )}
                </>
            )}
        </Card>
    );
}
