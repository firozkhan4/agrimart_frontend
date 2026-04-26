import { useUIStore } from '../store/useUIStore';
import { useProductStore } from '../store/useProductStore';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import { useCheckout } from '../hooks/useCheckout';
import * as Modals from './Modals';

export default function ModalManager() {
    const ui = useUIStore();
    const { products } = useProductStore();
    const { user } = useAuthStore();
    const { addToCart } = useCartStore();
    const { initiateOrder } = useCheckout();

    const selectedProduct = ui.selectedProduct;
    const selectedOrder = ui.selectedOrder;
    const linkedProduct = products.find(p => p._id === selectedOrder?.productId) || null;

    return (
        <>
            <Modals.ProductDetailModal
                product={selectedProduct}
                user={user}
                onClose={ui.closeModals}
                onGenerateInvoice={() => ui.setIsInvoiceOpen(true)}
                onAddToCart={addToCart}
                onBuyNow={(p) => { ui.setSelectedProduct(p); ui.setIsDirectBuyOpen(true); }}
            />

            {ui.isInvoiceOpen && <Modals.InvoiceModal product={selectedProduct} onClose={() => ui.setIsInvoiceOpen(false)} />}

            <Modals.PaymentConfirmationModal
                isOpen={ui.isConfirmOpen}
                onClose={() => ui.setIsConfirmOpen(false)}
                onConfirm={() => ui.onConfirmAction?.action()}
                amount={ui.confirmAmount}
                paymentMethod={ui.confirmPaymentMethod}
            />

            <Modals.DirectBuyModal
                product={selectedProduct}
                isOpen={ui.isDirectBuyOpen}
                onClose={() => ui.setIsDirectBuyOpen(false)}
                onConfirm={(details) => initiateOrder(details, [selectedProduct], true)}
            />

            <Modals.PaymentStatusModal
                isOpen={ui.statusModal.isOpen}
                onClose={() => ui.setStatusModal({ ...ui.statusModal, isOpen: false })}
                status={ui.statusModal.status}
                message={ui.statusModal.message}
            />

            <Modals.TrackOrderModal order={selectedOrder} product={linkedProduct} isOpen={ui.isTrackingOpen} onClose={ui.closeModals} />
            <Modals.OrderDetailsModal order={selectedOrder} product={linkedProduct} isOpen={ui.isOrderDetailsOpen} onClose={ui.closeModals} />
        </>
    );
}