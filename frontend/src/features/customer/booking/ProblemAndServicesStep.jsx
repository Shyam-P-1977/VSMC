import { Mic, MicOff, ArrowRight, ArrowLeft } from 'lucide-react';
import { Card, Button, Textarea, FileDropzone } from '../../../shared/ui';

export function ProblemAndServicesStep({
  center, setStep, centerServices, selectedServiceIds, selectedProblemChips, isOtherSelected, setIsOtherSelected, problemDescription, setProblemDescription, urgency, setUrgency, problemStarted, setProblemStarted, problemFrequency, setProblemFrequency, problemPhotos, setProblemPhotos, isRecording, speechSupported, handleToggleProblemChip, handleToggleService, handleToggleVoice, handleProceedToReview, PROBLEM_CHIPS, URGENCY_LEVELS, PROBLEM_STARTED_OPTIONS, PROBLEM_FREQUENCY_OPTIONS
}) {
  return (
    <div className="space-y-6">
      <Card className="p-6 md:p-8 space-y-6 bg-surface-raised">
        <div>
          <h3 className="text-xl font-bold font-display uppercase tracking-wide text-content">
            What is the problem or service needed?
          </h3>
          <p className="text-xs text-muted mt-1">
            Pick common problem symptoms or choose standard services offered by {center?.name}
          </p>
        </div>

        {/* Problem Chips (Required Set) */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">
            Select Symptoms / Issues (Auto-suggests matching services)
          </label>
          <div className="flex flex-wrap gap-2.5">
            {PROBLEM_CHIPS.map((chip) => {
              const isSelected = selectedProblemChips.includes(chip.id);
              return (
                <button
                  key={chip.id}
                  type="button"
                  aria-pressed={isSelected} onClick={() => handleToggleProblemChip(chip)}
                  className={`px-3.5 py-2 rounded-panel text-xs font-semibold border flex items-center gap-2 transition ${
                    isSelected
                      ? 'bg-yellow-signal text-ink border-yellow-signal shadow-sm font-bold'
                      : 'bg-white dark:bg-slate-800 border-edge text-muted hover:border-teal-500'
                  }`}
                >
                  <span>{chip.icon}</span>
                  <span>{chip.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center's Catalog Services */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">
            Services Offered by this Center ({selectedServiceIds.length} Selected)
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-80 overflow-y-auto p-1">
            {centerServices.map((s) => {
              const isSelected = selectedServiceIds.includes(s.service_id);
              return (
                <button type="button" aria-pressed={isSelected}
                  key={s.service_id}
                  onClick={() => handleToggleService(s.service_id)}
                  className={`p-3.5 rounded-panel border cursor-pointer transition flex items-center justify-between ${
                    isSelected
                      ? 'border-yellow-signal bg-yellow-tint/30 dark:bg-yellow-signal/10 shadow-sm'
                      : 'border-edge hover:border-teal-500 bg-white dark:bg-slate-800/60'
                  }`}
                >
                  <div className="pr-2">
                    <h4 className="font-bold text-xs text-content">{s.name}</h4>
                    <p className="text-xs text-slate-500">Est. {s.estimated_hours || 1.5} hrs</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-bold text-xs text-teal-800 dark:text-yellow-signal">
                      ₹{s.price}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Other / Custom Problem Toggle */}
        <div className="pt-2">
          <label className="inline-flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={isOtherSelected}
              onChange={(e) => setIsOtherSelected(e.target.checked)}
              className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500"
            />
            <span className="text-xs font-bold text-content">
              Other / My problem is not in the list (Description becomes required)
            </span>
          </label>
        </div>

        {/* Problem Description & Voice */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold uppercase tracking-wider text-muted">
              Describe your problem {isOtherSelected ? '(Required, min 10 characters)' : '(Optional)'}
            </label>
            {speechSupported && (
              <button
                type="button"
                onClick={handleToggleVoice}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition ${
                  isRecording
                    ? 'bg-rose-500 text-white animate-pulse'
                    : 'bg-teal-50 dark:bg-teal-950 text-teal-800 dark:text-teal-200 hover:bg-teal-100'
                }`}
              >
                {isRecording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                <span>{isRecording ? 'Listening...' : 'Voice Input'}</span>
              </button>
            )}
          </div>

          <Textarea
            rows={3}
            maxLength={1000}
            placeholder={
              isOtherSelected
                ? 'Please describe your vehicle problem in detail (minimum 10 characters)...'
                : 'Add any specific symptoms, dashboard warnings, or mechanic instructions...'
            }
            value={problemDescription}
            onChange={(e) => setProblemDescription(e.target.value)}
          />
          <span className="text-xs text-slate-400 block text-right">
            {problemDescription.length} / 1000 characters
          </span>
        </div>

        {/* Urgency, Started, Frequency */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">
              Urgency
            </label>
            <select
              value={urgency}
              onChange={(e) => setUrgency(e.target.value)}
              className="w-full px-3 py-2 rounded-panel border border-edge bg-white dark:bg-slate-800 text-xs font-semibold text-content"
            >
              {URGENCY_LEVELS.map((u) => (
                <option key={u.id} value={u.id}>{u.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">
              When did it start?
            </label>
            <select
              value={problemStarted}
              onChange={(e) => setProblemStarted(e.target.value)}
              className="w-full px-3 py-2 rounded-panel border border-edge bg-white dark:bg-slate-800 text-xs font-semibold text-content"
            >
              {PROBLEM_STARTED_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">
              How often?
            </label>
            <select
              value={problemFrequency}
              onChange={(e) => setProblemFrequency(e.target.value)}
              className="w-full px-3 py-2 rounded-panel border border-edge bg-white dark:bg-slate-800 text-xs font-semibold text-content"
            >
              {PROBLEM_FREQUENCY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Photos Dropzone (Max 3) */}
        <div className="pt-2">
          <FileDropzone
            files={problemPhotos}
            onChange={setProblemPhotos}
            onFilesChange={setProblemPhotos}
            maxFiles={3}
          />
        </div>

        {/* Stepper Navigation */}
        <div className="flex items-center justify-between pt-6 border-t border-edge">
          <Button variant="outline" onClick={() => setStep(1)} icon={ArrowLeft}>
            Back
          </Button>
          <Button variant="primary" size="lg" onClick={handleProceedToReview} icon={ArrowRight}>
            Review Summary
          </Button>
        </div>
      </Card>
    </div>
  );
}
