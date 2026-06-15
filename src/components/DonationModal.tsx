import React, { useState } from 'react';
import { MomProfile } from '../types';
import { openVKPay, purchaseVotes, tapticNotification } from '../vkBridge';
import { createDonation, confirmDonation } from '../api/api';

interface Props {
  recipient: MomProfile;
  onClose: () => void;
}

const AMOUNTS_RUB = [50, 100, 200, 500, 1000, 2000];
const AMOUNTS_VOTES = [1, 5, 10, 25, 50, 100];

type PayMethod = 'card' | 'votes';

export function DonationModal({ recipient, onClose }: Props) {
  const [payMethod, setPayMethod] = useState<PayMethod>('card');
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState('');
  const [message, setMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [success, setSuccess] = useState(false);

  const amounts = payMethod === 'card' ? AMOUNTS_RUB : AMOUNTS_VOTES;
  const currency = payMethod === 'card' ? '₽' : 'голосов';

  const finalAmount =
    selectedAmount ?? (customAmount ? parseInt(customAmount) : 0);

  const handleDonate = async () => {
    if (!finalAmount || finalAmount <= 0) return;
    setIsProcessing(true);

    try {
      // 1. Create donation record
      const donation = await createDonation({
        recipientId: recipient.id,
        amount: finalAmount,
        currency: payMethod === 'card' ? 'RUB' : 'votes',
        message,
      });

      // 2. Process payment
      if (payMethod === 'card') {
        const result = await openVKPay(
          finalAmount,
          `Донат для ${recipient.firstName} ${recipient.lastName}`
        );
        await confirmDonation(donation.id, result);
      } else {
        const result = await purchaseVotes(finalAmount);
        await confirmDonation(donation.id, result);
      }

      setSuccess(true);
      tapticNotification('success');

      setTimeout(onClose, 2000);
    } catch (e: any) {
      console.error('Donation failed:', e);
      tapticNotification('error');
      alert('Не удалось выполнить донат. Попробуйте позже.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (success) {
    return (
      <div className="donation-modal">
        <div style={{ fontSize: 80 }}>🎉</div>
        <h2 style={{ marginTop: 16 }}>Спасибо!</h2>
        <p style={{ color: '#888', marginTop: 8 }}>
          Вы поддержали {recipient.firstName} на {finalAmount} {currency}
        </p>
      </div>
    );
  }

  return (
    <div className="donation-modal">
      {/* Close button */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700 }}>🎁 Поддержать</h2>
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            fontSize: 24,
            cursor: 'pointer',
            color: '#888',
          }}
        >
          ✕
        </button>
      </div>

      {/* Recipient info */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          marginBottom: 20,
          background: '#FCE4F3',
          borderRadius: 12,
          padding: 12,
        }}
      >
        <img
          src={recipient.avatar}
          alt=""
          style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover' }}
        />
        <div style={{ textAlign: 'left' }}>
          <div style={{ fontWeight: 600 }}>
            {recipient.firstName} {recipient.lastName}
          </div>
          <div style={{ fontSize: 13, color: '#888' }}>получит ваш донат</div>
        </div>
      </div>

      {/* Payment method */}
      <div className="payment-tabs">
        <button
          className={`payment-tab ${payMethod === 'card' ? 'payment-tab--active' : ''}`}
          onClick={() => {
            setPayMethod('card');
            setSelectedAmount(null);
          }}
        >
          💳 Карта (₽)
        </button>
        <button
          className={`payment-tab ${payMethod === 'votes' ? 'payment-tab--active' : ''}`}
          onClick={() => {
            setPayMethod('votes');
            setSelectedAmount(null);
          }}
        >
          ⭐ Голоса VK
        </button>
      </div>

      {/* Amount selection */}
      <div className="donation-amount-grid">
        {amounts.map((amount) => (
          <button
            key={amount}
            className={`donation-amount-btn ${
              selectedAmount === amount ? 'donation-amount-btn--active' : ''
            }`}
            onClick={() => {
              setSelectedAmount(amount);
              setCustomAmount('');
            }}
          >
            {amount} {payMethod === 'card' ? '₽' : '⭐'}
          </button>
        ))}
      </div>

      {/* Custom amount */}
      <input
        className="form-input"
        type="number"
        placeholder={`Своя сумма (${currency})`}
        value={customAmount}
        onChange={(e) => {
          setCustomAmount(e.target.value);
          setSelectedAmount(null);
        }}
        style={{ marginBottom: 12 }}
      />

      {/* Message */}
      <input
        className="form-input"
        placeholder="Сообщение (необязательно) 💬"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        style={{ marginBottom: 12 }}
      />

      {/* Submit */}
      <button
        className="donation-submit-btn"
        onClick={handleDonate}
        disabled={!finalAmount || finalAmount <= 0 || isProcessing}
        style={{ opacity: !finalAmount || isProcessing ? 0.5 : 1 }}
      >
        {isProcessing
          ? 'Обработка...'
          : `Отправить ${finalAmount || 0} ${currency}`}
      </button>
    </div>
  );
}