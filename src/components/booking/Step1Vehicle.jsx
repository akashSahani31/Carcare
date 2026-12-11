import React from 'react';
import { Car, Check } from 'lucide-react';
import { CAR_BRANDS, FUEL_TYPES } from '../../lib/constants';
import { useLanguage } from '../../context/LanguageContext';

export default function Step1Vehicle({ vehicle, onChange, savedVehicles }) {
  const { t } = useLanguage();
  const brandList = Object.keys(CAR_BRANDS);
  const models = CAR_BRANDS[vehicle.manufacturer] || ['Other Car Model'];
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 28 }, (_, i) => currentYear - i);

  const handleBrandChange = (brand) => {
    const nextModels = CAR_BRANDS[brand] || ['Other Car Model'];
    onChange({
      ...vehicle,
      id: null,
      manufacturer: brand,
      model: nextModels[0],
    });
  };

  return (
    <div>
      <h2 style={{ marginBottom: '1rem' }}>
        <Car size={24} style={{ display: 'inline', marginRight: 8, verticalAlign: 'middle' }} />
        {t('s1_title')}
      </h2>

      {savedVehicles.length > 0 && (
        <div style={{ marginBottom: '1.25rem' }}>
          <p className="form-label">{t('s1_saved_vehicles')}</p>
          <div className="chip-group">
            {savedVehicles.map((v) => {
              const isSelected = vehicle.id === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  className={`chip-btn ${isSelected ? 'selected' : ''}`}
                  onClick={() => onChange({ ...v })}
                >
                  {isSelected && <Check size={16} />}
                  {v.manufacturer} {v.model} ({v.year})
                  {v.registration_number ? ` • ${v.registration_number}` : ''}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid-2">
        <div className="form-group">
          <label className="form-label" htmlFor="v-brand">
            {t('s1_brand')} *
          </label>
          <select
            id="v-brand"
            className="form-select"
            value={vehicle.manufacturer}
            onChange={(e) => handleBrandChange(e.target.value)}
          >
            {brandList.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="v-model">
            {t('s1_model')} *
          </label>
          {vehicle.manufacturer === 'Other' ? (
            <input
              id="v-model"
              type="text"
              className="form-input"
              value={vehicle.model}
              onChange={(e) => onChange({ ...vehicle, id: null, model: e.target.value })}
              placeholder="Enter car model"
            />
          ) : (
            <select
              id="v-model"
              className="form-select"
              value={models.includes(vehicle.model) ? vehicle.model : models[0]}
              onChange={(e) => onChange({ ...vehicle, id: null, model: e.target.value })}
            >
              {models.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="v-year">
            {t('s1_year')} *
          </label>
          <select
            id="v-year"
            className="form-select"
            value={vehicle.year}
            onChange={(e) => onChange({ ...vehicle, id: null, year: Number(e.target.value) })}
          >
            {years.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="v-fuel">
            {t('s1_fuel')} *
          </label>
          <select
            id="v-fuel"
            className="form-select"
            value={vehicle.fuel_type}
            onChange={(e) => onChange({ ...vehicle, id: null, fuel_type: e.target.value })}
          >
            {FUEL_TYPES.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="v-reg">
          {t('s1_reg')}
        </label>
        <input
          id="v-reg"
          type="text"
          className="form-input"
          placeholder={t('s1_reg_ph')}
          value={vehicle.registration_number || ''}
          onChange={(e) =>
            onChange({ ...vehicle, id: null, registration_number: e.target.value.toUpperCase() })
          }
        />
      </div>
    </div>
  );
}
