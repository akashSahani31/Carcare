import React from 'react';
import { Info } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function PriceBreakdown({ pricing, extraInspectionCost = 0, extraCostStatus = 'none' }) {
  const { t } = useLanguage();

  const extraAdded = extraCostStatus === 'approved' ? Number(extraInspectionCost || 0) : 0;
  const finalTotal = Number(pricing.totalEstimatedCost || 0) + extraAdded;

  return (
    <div className="price-box">
      <h3 style={{ marginBottom: '0.85rem' }}>{t('price_title')}</h3>

      <div className="price-row">
        <span>{t('price_service_charge')}</span>
        <strong>₹{Number(pricing.serviceCharge || 0).toLocaleString('en-IN')}</strong>
      </div>
      <div className="price-row">
        <span>{t('price_parts')}</span>
        <strong>₹{Number(pricing.partsEstimate || 0).toLocaleString('en-IN')}</strong>
      </div>
      <div className="price-row">
        <span>{t('price_labour')}</span>
        <strong>₹{Number(pricing.labourCharge || 0).toLocaleString('en-IN')}</strong>
      </div>
      <div className="price-row">
        <span>{t('price_taxes')}</span>
        <strong>₹{Number(pricing.taxAmount || 0).toLocaleString('en-IN')}</strong>
      </div>

      {extraAdded > 0 && (
        <div className="price-row">
          <span>{t('approval_approve')}</span>
          <strong>₹{extraAdded.toLocaleString('en-IN')}</strong>
        </div>
      )}

      <div className="price-total">
        <span>{t('price_total')}</span>
        <span>₹{finalTotal.toLocaleString('en-IN')}</span>
      </div>

      <div className="alert alert-info" style={{ marginTop: '0.9rem', marginBottom: 0 }}>
        <Info size={20} style={{ flexShrink: 0 }} />
        <span style={{ fontSize: '0.92rem' }}>{t('price_inspection_notice')}</span>
      </div>
    </div>
  );
}
