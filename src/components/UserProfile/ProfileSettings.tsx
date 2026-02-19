import React, { useState } from 'react';
import { User, Save, X, Bell, Shield, Heart } from 'lucide-react';
import type { UserProfile } from '../../types';

interface ProfileSettingsProps {
  profile: UserProfile;
  onSave: (profile: UserProfile) => void;
  onClose: () => void;
}

export const ProfileSettings: React.FC<ProfileSettingsProps> = ({ profile, onSave, onClose }) => {
  const [form, setForm] = useState<UserProfile>(profile);

  const update = <K extends keyof UserProfile>(key: K, value: UserProfile[K]) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="bg-white rounded-2xl shadow-2xl overflow-hidden w-full max-w-md">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-teal-500 to-teal-600">
        <div className="flex items-center gap-2 text-white">
          <User className="w-5 h-5" />
          <h2 className="font-bold text-lg">Health Profile</h2>
        </div>
        <button onClick={onClose} className="text-white/80 hover:text-white transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
        {/* Age Group */}
        <div>
          <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
            <User className="w-4 h-4 text-teal-500" />
            Age Group
          </label>
          <div className="flex gap-3">
            {(['child', 'adult', 'senior'] as const).map(age => (
              <button
                key={age}
                onClick={() => update('ageGroup', age)}
                className={`flex-1 py-2 rounded-xl text-sm font-medium capitalize transition-all ${
                  form.ageGroup === age
                    ? 'bg-teal-500 text-white shadow-md'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {age === 'child' ? '👶 Child' : age === 'adult' ? '🧑 Adult' : '👴 Senior'}
              </button>
            ))}
          </div>
        </div>

        {/* Sensitivity Level */}
        <div>
          <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
            <Shield className="w-4 h-4 text-teal-500" />
            Sensitivity Level
          </label>
          <div className="flex gap-3">
            {(['low', 'medium', 'high'] as const).map(level => (
              <button
                key={level}
                onClick={() => update('sensitivityLevel', level)}
                className={`flex-1 py-2 rounded-xl text-sm font-medium capitalize transition-all ${
                  form.sensitivityLevel === level
                    ? level === 'low' ? 'bg-green-500 text-white shadow-md'
                      : level === 'medium' ? 'bg-yellow-500 text-white shadow-md'
                      : 'bg-red-500 text-white shadow-md'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {/* Health Conditions */}
        <div>
          <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
            <Heart className="w-4 h-4 text-teal-500" />
            Health Conditions
          </label>
          <div className="space-y-2.5">
            {[
              { key: 'hasAsthma' as const, label: '🌬️ Asthma', desc: 'Affects route recommendations' },
              { key: 'hasCOPD' as const, label: '🫁 COPD', desc: 'Chronic obstructive pulmonary disease' },
              { key: 'hasCardiovascular' as const, label: '❤️ Cardiovascular', desc: 'Heart & circulatory conditions' },
            ].map(({ key, label, desc }) => (
              <label key={key} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors">
                <div>
                  <div className="text-sm font-medium text-gray-700">{label}</div>
                  <div className="text-xs text-gray-500">{desc}</div>
                </div>
                <div
                  onClick={() => update(key, !form[key])}
                  className={`w-10 h-6 rounded-full transition-colors relative ${
                    form[key] ? 'bg-teal-500' : 'bg-gray-300'
                  }`}
                >
                  <div
                    className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                      form[key] ? 'left-5' : 'left-1'
                    }`}
                  />
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Preferred Route Type */}
        <div>
          <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
            Preferred Route Type
          </label>
          <div className="flex gap-2">
            {(['healthiest', 'balanced', 'fastest'] as const).map(type => (
              <button
                key={type}
                onClick={() => update('preferredRouteType', type)}
                className={`flex-1 py-2 rounded-xl text-xs font-medium capitalize transition-all ${
                  form.preferredRouteType === type
                    ? 'bg-teal-500 text-white shadow-md'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {type === 'healthiest' ? '🌿' : type === 'fastest' ? '⚡' : '⚖️'} {type}
              </button>
            ))}
          </div>
        </div>

        {/* AQI Threshold */}
        <div>
          <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
            <Bell className="w-4 h-4 text-teal-500" />
            Alert Threshold (AQI: {form.aqiThreshold})
          </label>
          <input
            type="range"
            min={50}
            max={300}
            step={10}
            value={form.aqiThreshold}
            onChange={e => update('aqiThreshold', parseInt(e.target.value))}
            className="w-full accent-teal-500"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>50 (Moderate)</span>
            <span>300 (Severe)</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-gray-100 bg-gray-50">
        <button
          onClick={() => { onSave(form); onClose(); }}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-teal-500 hover:bg-teal-600 text-white font-semibold transition-colors"
        >
          <Save className="w-4 h-4" />
          Save Profile
        </button>
      </div>
    </div>
  );
};
