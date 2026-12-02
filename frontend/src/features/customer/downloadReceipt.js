import toast from 'react-hot-toast';
import apiClient from '../../api/client';

export async function downloadReceipt(paymentId) {
  try {
    const { data } = await apiClient.get('/payments/' + paymentId + '/receipt/pdf', { responseType: 'blob' });
    const url = URL.createObjectURL(data);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'VSCMS-receipt-' + paymentId + '.pdf';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    toast.error('Could not download the receipt. Try again.');
  }
}
