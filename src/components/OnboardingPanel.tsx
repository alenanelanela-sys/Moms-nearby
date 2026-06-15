import React, { useState } from 'react';
import { useAppStore } from '../store/store';
import { Interest, INTEREST_LABELS, Baby } from '../types';
import { createProfile } from '../api/api';
import { useGeolocation } from '../hooks/useGeolocation';
import { tapticNotification } from '../vkBridge';

const ALL_INTERESTS: Interest[] = Object.keys(INTEREST_LABELS) as Interest[];

export function OnboardingPanel() {
  const { vkUser, setMyProfile, setOnboardingDone, position } = useAppStore();
  const { requestGeolocation } = useGeolocation();

  const [step, setStep] = useState(0);
  const [bio, setBio] = useState('');
  const [interests, setInterests] = useState<Interest[]>([]);
  const [babies, setBabies] = useState<{ name: string; birthDate: string; gender: 'boy' | 'girl' }[]>([
    { name: '', birthDate: '', gender: 'girl' },
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleInterest = (interest: Interest) => {
    if (interests.includes(interest)) {
      setInterests(interests.filter((i) => i !== interest));
    } else {
      setInterests([...interests, interest]);
    }
  };

  const updateBaby = (index: number, field: string, value: string) => {
    const updated = [...babies];
    (updated[index] as any)[field] = value;
    setBabies(updated);
  };

  const addBaby = () => {
    setBabies([...babies, { name: '', birthDate: '', gender: 'girl' }]);
  };

  const removeBaby = (index: number) => {
    if (babies.length > 1) {
      setBabies(babies.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async () => {
    if (!vkUser || !position) return;

    setIsSubmitting(true);
    try {
      const profile = await createProfile({
        vkId: vkUser.id,
        firstName: vkUser.first_name,
        lastName: vkUser.last_name,
        avatar: vkUser.photo_200,
        bio,
        latitude: position.latitude,
        longitude: position.longitude,
        cityName: vkUser.city?.title || 'Не указан',
        interests,
        babies: babies.filter((b) => b.name && b.birthDate),
      });

      setMyProfile(profile);
      setOnboardingDone(true);
      tapticNotification('success');
    } catch (e) {
      console.error('Failed to create profile:', e);
      tapticNotification('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step 0: Welcome
  if (step === 0) {
    return (
      <div className="onboarding">
        <div className="onboarding__emoji">👩‍👧‍👦</div>
        <h1 className="onboarding__title">МамыРядом</h1>
        <p className="onboarding__subtitle">
          Найдите мам по соседству для прогулок, общения и дружбы!
          Мы подберём вам компанию по интересам и возрасту малышей.
        </p>
        <button
          className="btn-primary"
          onClick={() => {
            requestGeolocation();
            setStep(1);
          }}
        >
          Начать 🚀
        </button>
      </div>
    );
  }

  // Step 1: Bio
  if (step === 1) {
    return (
      <div className="onboarding" style={{ justifyContent: 'flex-start', paddingTop: 40 }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>📝</div>
        <h2 style={{ marginBottom: 4 }}>Расскажите о себе</h2>
        <p style={{ color: '#888', marginBottom: 24, fontSize: 14 }}>
          Это поможет другим мамам узнать вас
        </p>
        <div className="onboarding__form">
          <div className="form-field">
            <label>О себе</label>
            <textarea
              className="form-input form-textarea"
              placeholder="Я мама двоих детей, люблю прогулки в парке..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>
          <button className="btn-primary" onClick={() => setStep(2)}>
            Далее →
          </button>
        </div>
      </div>
    );
  }

  // Step 2: Babies
  if (step === 2) {
    return (
      <div className="onboarding" style={{ justifyContent: 'flex-start', paddingTop: 40 }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>👶</div>
        <h2 style={{ marginBottom: 4 }}>Ваши малыши</h2>
        <p style={{ color: '#888', marginBottom: 24, fontSize: 14 }}>
          Укажите информацию о детях
        </p>
        <div className="onboarding__form">
          {babies.map((baby, index) => (
            <div
              key={index}
              style={{
                background: '#FCE4F3',
                borderRadius: 12,
                padding: 16,
                marginBottom: 12,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <strong>Малыш {index + 1}</strong>
                {babies.length > 1 && (
                  <button
                    onClick={() => removeBaby(index)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 16 }}
                  >
                    ✕
                  </button>
                )}
              </div>
              <div className="form-field">
                <label>Имя</label>
                <input
                  className="form-input"
                  placeholder="Имя малыша"
                  value={baby.name}
                  onChange={(e) => updateBaby(index, 'name', e.target.value)}
                />
              </div>
              <div className="form-field">
                <label>Дата рождения</label>
                <input
                  className="form-input"
                  type="date"
                  value={baby.birthDate}
                  onChange={(e) => updateBaby(index, 'birthDate', e.target.value)}
                />
              </div>
              <div className="form-field">
                <label>Пол</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    className={`filter-chip ${baby.gender === 'girl' ? 'filter-chip--active' : ''}`}
                    onClick={() => updateBaby(index, 'gender', 'girl')}
                  >
                    👧 Девочка
                  </button>
                  <button
                    className={`filter-chip ${baby.gender === 'boy' ? 'filter-chip--active' : ''}`}
                    onClick={() => updateBaby(index, 'gender', 'boy')}
                  >
                    👦 Мальчик
                  </button>
                </div>
              </div>
            </div>
          ))}
          <button
            className="btn-secondary"
            onClick={addBaby}
            style={{ marginBottom: 12 }}
          >
            + Добавить ребёнка
          </button>
          <button className="btn-primary" onClick={() => setStep(3)}>
            Далее →
          </button>
        </div>
      </div>
    );
  }

  // Step 3: Interests
  if (step === 3) {
    return (
      <div className="onboarding" style={{ justifyContent: 'flex-start', paddingTop: 40 }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>💡</div>
        <h2 style={{ marginBottom: 4 }}>Ваши интересы</h2>
        <p style={{ color: '#888', marginBottom: 24, fontSize: 14 }}>
          Выберите что вам нравится (минимум 2)
        </p>
        <div className="filter-chips" style={{ justifyContent: 'center', marginBottom: 24 }}>
          {ALL_INTERESTS.map((interest) => (
            <button
              key={interest}
              className={`filter-chip ${
                interests.includes(interest) ? 'filter-chip--active' : ''
              }`}
              onClick={() => toggleInterest(interest)}
            >
              {INTEREST_LABELS[interest]}
            </button>
          ))}
        </div>
        <button
          className="btn-primary"
          onClick={handleSubmit}
          disabled={interests.length < 2 || isSubmitting}
          style={{ opacity: interests.length < 2 || isSubmitting ? 0.5 : 1 }}
        >
          {isSubmitting ? 'Сохранение...' : 'Готово! ✨'}
        </button>
      </div>
    );
  }

  return null;
}