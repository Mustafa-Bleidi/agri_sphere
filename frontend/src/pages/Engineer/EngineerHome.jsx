import React from 'react';
import { Bug, MessageSquare, MessagesSquare, Package, Star, Store } from 'lucide-react';

import { Badge, Button, Columns, EmptyState, PageHeader, Panel, RowList, StatGrid } from '../../components/ui';
import { NewOrdersNotice } from '../../components/commerce/SellerOrders';
import { CONSULTATION_TYPES } from '../../components/consultations/consultationTypes';
import { useAuth } from '../../context/AuthContext';
import { averageRating } from '../../utils/format';
import { isLowStock } from '../../utils/products';

const ACTIONS = [
    { key: 'store', to: '/engineer/marketplace', icon: Store, title: 'Manage your store' },
    { key: 'feedback', to: '/engineer/feedback', icon: Star, title: 'Read farmer feedback' },
];

function EngineerHome({ consultations: { pending, loading: loadingRequests, unreadCount }, reviews, listings: { products, loading }, newOrders }) {
    const { user } = useAuth();

    const pestReports = pending.filter(({ type }) => type === 'pest').length;
    const lowStock = products.filter(isLowStock).length;

    // Pest reports are emergencies, so they lead the list.
    const queue = [...pending].sort((a, b) => (b.type === 'pest') - (a.type === 'pest')).slice(0, 4);

    return (
        <>
            <PageHeader title={`Welcome back, ${user?.name}`} />
            <NewOrdersNotice count={newOrders} to="/engineer/orders" />

            <StatGrid
                items={[
                    { label: 'New requests', value: loadingRequests ? '…' : pending.length, icon: MessageSquare },
                    { label: 'Pest reports', value: loadingRequests ? '…' : pestReports, icon: Bug },
                    { label: 'Unread messages', value: loadingRequests ? '…' : unreadCount, icon: MessagesSquare },
                    { label: 'Products listed', value: loading ? '…' : products.length, note: lowStock > 0 && `${lowStock} low on stock`, icon: Package },
                    { label: 'Average rating', value: reviews.length ? averageRating(reviews) : '–', note: `From ${reviews.length} ${reviews.length === 1 ? 'review' : 'reviews'}`, icon: Star },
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
                            items={queue.map(({ consultation_id: id, farmer, topic, type }) => {
                                const { label, icon, tone } = CONSULTATION_TYPES[type] ?? CONSULTATION_TYPES.question;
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
