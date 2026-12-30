import React from 'react';
import { Bug, MessageSquare, Package, Star, Store, Video } from 'lucide-react';

import { Badge, Button, Columns, EmptyState, Notice, PageHeader, Panel, RowList, StatGrid } from '../../components/ui';
import { NewOrdersNotice } from '../../components/commerce/SellerOrders';
import { useAuth } from '../../context/AuthContext';
import { averageRating } from '../../utils/format';
import { isLowStock } from '../../utils/products';
import { CONSULTATION_TYPES } from './consultationTypes';

const ACTIONS = [
    { key: 'calls', to: '/engineer/video-call', icon: Video, title: 'Start a video call' },
    { key: 'store', to: '/engineer/marketplace', icon: Store, title: 'Manage your store' },
    { key: 'feedback', to: '/engineer/feedback', icon: Star, title: 'Read farmer feedback' },
];

function EngineerHome({ consultations, upcomingCalls, reviews, listings: { products, loading }, newOrders }) {
    const { user } = useAuth();

    const pending = consultations.filter(({ status }) => status === 'pending');
    const pestReports = pending.filter(({ type }) => type === 'pest').length;
    const lowStock = products.filter(isLowStock).length;

    // Pest reports are emergencies, so they lead the list.
    const queue = [...pending].sort((a, b) => (b.type === 'pest') - (a.type === 'pest')).slice(0, 4);

    return (
        <>
            <PageHeader title={`Welcome back, ${user?.name}`} />
            <NewOrdersNotice count={newOrders} to="/engineer/orders" />
            <Notice>Consultations, calls and ratings show sample data. Your store and orders are live.</Notice>

            <StatGrid
                items={[
                    { label: 'Pending consultations', value: pending.length, icon: MessageSquare },
                    { label: 'Pest reports', value: pestReports, icon: Bug },
                    { label: 'Upcoming calls', value: upcomingCalls.length, icon: Video },
                    { label: 'Products listed', value: loading ? '…' : products.length, note: lowStock > 0 && `${lowStock} low on stock`, icon: Package },
                    { label: 'Average rating', value: averageRating(reviews), note: `From ${reviews.length} reviews`, icon: Star },
                ]}
            />

            <Columns>
                <Panel
                    title="Waiting for you"
                    action={<Button to="/engineer/consultations" variant="secondary" size="sm">View all</Button>}
                >
                    {queue.length === 0 ? (
                        <EmptyState icon={MessageSquare} title="You are all caught up">New farmer requests will show up here.</EmptyState>
                    ) : (
                        <RowList
                            items={queue.map(({ id, farmer, topic, type }) => {
                                const { label, icon, tone } = CONSULTATION_TYPES[type];
                                return { key: id, to: '/engineer/consultations', icon, title: topic, meta: farmer, aside: <Badge tone={tone}>{label}</Badge> };
                            })}
                        />
                    )}
                </Panel>

                <Panel title="Quick actions"><RowList items={ACTIONS} /></Panel>
            </Columns>
        </>
    );
}

export default EngineerHome;
