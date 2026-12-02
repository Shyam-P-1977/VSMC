import { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { vehicleApi, centerApi, requestApi } from '../../../api';
import { useAuth } from '../../../app/context/AuthContext';

export function useBookingWizard() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  // Selected Center
  const centerIdParam = searchParams.get('center_id');
  const [center, setCenter] = useState(() => {
    try {
      const saved = sessionStorage.getItem('vscms_selected_center');
      const cached = saved ? JSON.parse(saved) : null;
      return centerIdParam && String(cached?.id) !== centerIdParam ? null : cached;
    } catch {
      return null;
    }
  });

  const draftKey = 'vscms_draft_booking_' + user.User_ID + '_' + (centerIdParam || center?.id || '');
  const [draft] = useState(() => {
    try { return JSON.parse(localStorage.getItem(draftKey)) || {}; } catch { return {}; }
  });
  const restoring = useRef(draft);
  const slotCheck = useRef(0);
  // Stepper state (1: Vehicle & Slot, 2: Problem & Services, 3: Review)
  const [step, setStep] = useState(1);

  // Data collections
  const [vehicles, setVehicles] = useState([]);
  const [centerServices, setCenterServices] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);

  // Selected Parameters
  const [selectedVehicleId, setSelectedVehicleId] = useState(draft.selectedVehicleId ?? null);
  const [selectedDate, setSelectedDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    const tomorrow = d.toLocaleDateString('en-CA');
    return draft.selectedDate >= tomorrow ? draft.selectedDate : tomorrow;
  });
  const [selectedSlotId, setSelectedSlotId] = useState(null);
  const [slotCheckResult, setSlotCheckResult] = useState(null); // { available: true/false, alternates: [] }
  const [checkingSlot, setCheckingSlot] = useState(false);
  const [slotUnavailableModalOpen, setSlotUnavailableModalOpen] = useState(false);

  // Problem / Services parameters
  const [selectedServiceIds, setSelectedServiceIds] = useState(draft.selectedServiceIds ?? []);
  const [selectedProblemChips, setSelectedProblemChips] = useState(draft.selectedProblemChips ?? []);
  const [isOtherSelected, setIsOtherSelected] = useState(draft.isOtherSelected ?? false);
  const [problemDescription, setProblemDescription] = useState(draft.problemDescription ?? '');
  const [urgency, setUrgency] = useState(draft.urgency ?? 'Routine');
  const [problemStarted, setProblemStarted] = useState(draft.problemStarted ?? 'Last 2-3 days');
  const [problemFrequency, setProblemFrequency] = useState(draft.problemFrequency ?? 'Intermittently (comes and goes)');
  const [problemPhotos, setProblemPhotos] = useState([]);

  // Voice Web Speech
  const [isRecording, setIsRecording] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const recognitionRef = useRef(null);

  // Inline Vehicle Add Modal
  const [showAddVehicleModal, setShowAddVehicleModal] = useState(false);
  const [newVehicle, setNewVehicle] = useState({
    registration_number: '',
    make: '',
    model: '',
    year: 2022,
    fuel_type: 'Petrol',
    color: 'White'
  });
  const [addingVehicle, setAddingVehicle] = useState(false);

  // Submitting Request
  const [submitting, setSubmitting] = useState(false);

  // Load Center details
  useEffect(() => {
    async function initCenter() {
      const targetCenterId = centerIdParam || center?.id;
      if (!targetCenterId) {
        toast.error('Please choose a service center first');
        navigate('/customer/centers', { replace: true });
        return;
      }

      try {
        setLoading(true);
        const centerRes = await centerApi.getCenterDetails(targetCenterId);
        const currentCenter = centerRes.center;
        setCenter(currentCenter);
        sessionStorage.setItem('vscms_selected_center', JSON.stringify(currentCenter));

        // Center catalog services
        setCenterServices(centerRes.services || []);

        // Load vehicles
        const vRes = await vehicleApi.list();
        const vList = vRes.vehicles || [];
        setVehicles(vList);

        const plateParam = searchParams.get('plate');
        if (plateParam && vList.length > 0) {
          const match = vList.find(v => v.Registration_Number === plateParam.toUpperCase());
          if (match) setSelectedVehicleId(match.Vehicle_ID);
        } else if (vList.length > 0 && !vList.some(v => v.Vehicle_ID === selectedVehicleId)) {
          setSelectedVehicleId(vList[0].Vehicle_ID);
        }
      } catch (err) {
        toast.error('Failed to load center details');
        navigate('/customer/centers');
      } finally {
        setLoading(false);
      }
    }

    initCenter();

    // Voice recognition setup
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-IN';
      recognition.onresult = (e) => {
        const text = e.results[0][0].transcript;
        setProblemDescription(prev => (prev ? `${prev} ${text}` : text));
        setIsRecording(false);
        toast.success('Voice transcribed!');
      };
      recognition.onerror = () => setIsRecording(false);
      recognition.onend = () => setIsRecording(false);
      recognitionRef.current = recognition;
    }
    return () => recognitionRef.current?.abort();
  }, [centerIdParam]);

  useEffect(() => {
    try {
      if (loading || restoring.current?.selectedSlotId) return;
      localStorage.setItem(draftKey, JSON.stringify({ step, selectedVehicleId, selectedDate, selectedSlotId, selectedServiceIds, selectedProblemChips, isOtherSelected, problemDescription, urgency, problemStarted, problemFrequency }));
    } catch { /* Storage may be unavailable in private browsing. */ }
  }, [draftKey, loading, step, selectedVehicleId, selectedDate, selectedSlotId, selectedServiceIds, selectedProblemChips, isOtherSelected, problemDescription, urgency, problemStarted, problemFrequency]);

  // Fetch slots for center and date
  useEffect(() => {
    const targetCenterId = centerIdParam || center?.id;
    if (!targetCenterId || !selectedDate) return;

    let current = true;
    slotCheck.current++;
    setCheckingSlot(false);
    async function loadSlots() {
      try {
        setSlotsLoading(true);
        const res = await centerApi.getCenterSlots(targetCenterId, selectedDate);
        const slotList = res.slots || [];
        if (!current) return;
        setSlots(slotList);
        const saved = restoring.current;
        if (saved?.selectedSlotId && saved.selectedDate === selectedDate && slotList.some(s => (s.id || s.Slot_ID) === saved.selectedSlotId)) {
          const check = await centerApi.checkSlotAvailability(targetCenterId, saved.selectedSlotId);
          if (!current) return;
          if (check.available) { setSelectedSlotId(saved.selectedSlotId); setSlotCheckResult(check); setStep(Math.min(3, Math.max(1, saved.step || 1))); }
        }
        restoring.current = null;

        // Reset selected slot unless still present
        if (selectedSlotId) {
          const stillThere = slotList.find(s => s.id === selectedSlotId || s.Slot_ID === selectedSlotId);
          if (!stillThere) {
            setSelectedSlotId(null);
            setSlotCheckResult(null);
          }
        }
      } catch {
        toast.error('Failed to fetch appointment slots');
      } finally {
        if (current) setSlotsLoading(false);
      }
    }

    loadSlots();
    return () => { current = false; };
  }, [center?.id, centerIdParam, selectedDate]);

  // Handle slot click + server availability check
  const handleSelectSlot = async (slot) => {
    const sId = slot.id || slot.Slot_ID;
    const targetCenterId = centerIdParam || center?.id;

    const sequence = ++slotCheck.current;
    try {
      setSlotCheckResult(null);
      setCheckingSlot(true);
      setSelectedSlotId(sId);
      const res = await centerApi.checkSlotAvailability(targetCenterId, sId);
      if (sequence !== slotCheck.current) return;
      setSlotCheckResult(res);

      if (res.available) {
        toast.success(`Slot available (${slot.start_time || slot.Start_Time} - ${slot.end_time || slot.End_Time})`);
      } else {
        // Slot is full!
        setSlotUnavailableModalOpen(true);
      }
    } catch (err) {
      if (sequence === slotCheck.current) toast.error('Error validating slot availability');
    } finally {
      if (sequence === slotCheck.current) setCheckingSlot(false);
    }
  };

  // Toggle problem chip and auto-suggest matching center services
  const handleToggleProblemChip = (chip) => {
    const isAlready = selectedProblemChips.includes(chip.id);
    let nextChips = [];
    if (isAlready) {
      nextChips = selectedProblemChips.filter(id => id !== chip.id);
    } else {
      nextChips = [...selectedProblemChips, chip.id];
      // Auto-suggest matching service
      const matchedService = centerServices.find(s =>
        s.name.toLowerCase().includes(chip.keyword) ||
        (s.description && s.description.toLowerCase().includes(chip.keyword))
      );
      if (matchedService && !selectedServiceIds.includes(matchedService.service_id)) {
        setSelectedServiceIds(prev => [...prev, matchedService.service_id]);
        toast.success(`Auto-suggested: ${matchedService.name}`, { icon: '✨' });
      }
    }
    setSelectedProblemChips(nextChips);
  };

  // Toggle service selection
  const handleToggleService = (serviceId) => {
    if (selectedServiceIds.includes(serviceId)) {
      setSelectedServiceIds(prev => prev.filter(id => id !== serviceId));
    } else {
      setSelectedServiceIds(prev => [...prev, serviceId]);
    }
  };

  // Voice toggle
  const handleToggleVoice = () => {
    if (!speechSupported || !recognitionRef.current) return;
    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
        toast('Listening to your problem description...', { icon: '🎙️' });
      } catch {
        setIsRecording(false);
      }
    }
  };

  // Inline vehicle addition
  const handleAddInlineVehicle = async (e) => {
    e.preventDefault();
    if (!newVehicle.registration_number?.trim() || !newVehicle.make?.trim() || !newVehicle.model?.trim()) {
      toast.error('Please enter registration plate, make, and model');
      return;
    }
    try {
      setAddingVehicle(true);
      const res = await vehicleApi.add({
        registration_number: newVehicle.registration_number.toUpperCase().trim(),
        make: newVehicle.make.trim(),
        model: newVehicle.model.trim(),
        year: Number(newVehicle.year) || 2022,
        fuel_type: newVehicle.fuel_type || 'Diesel',
        color: newVehicle.color || 'Classic White'
      });
      const created = res.vehicle;
      if (created) {
        setVehicles(prev => [...prev.filter(v => v.Vehicle_ID !== created.Vehicle_ID), created]);
        setSelectedVehicleId(created.Vehicle_ID);
      }
      setShowAddVehicleModal(false);
      setNewVehicle({
        registration_number: '',
        make: '',
        model: '',
        year: 2022,
        fuel_type: 'Diesel',
        color: 'Classic White'
      });
      toast.success('Vehicle registered and selected!');
    } catch (err) {
      console.error('Error adding vehicle:', err);
      toast.error(err.response?.data?.error || err.message || 'Failed to add vehicle');
    } finally {
      setAddingVehicle(false);
    }
  };

  // Step 1 -> Step 2 validation
  const handleProceedToProblem = () => {
    if (!selectedVehicleId) {
      toast.error('Please choose or register a vehicle');
      return;
    }
    if (!selectedSlotId) {
      toast.error('Please choose an appointment slot');
      return;
    }
    if (!slotCheckResult?.available) {
      toast.error('Selected slot is not confirmed available. Please pick another slot.');
      return;
    }
    setStep(2);
  };

  // Step 2 -> Step 3 validation
  const handleProceedToReview = () => {
    const hasServiceOrProblem = selectedServiceIds.length > 0 || selectedProblemChips.length > 0;

    // If "Other" is chosen, free-text description is REQUIRED (min 10 chars)
    if (isOtherSelected) {
      if (!problemDescription || problemDescription.trim().length < 10) {
        toast.error('Because you selected "Other", please describe your problem (minimum 10 characters).');
        return;
      }
    } else if (!hasServiceOrProblem && (!problemDescription || problemDescription.trim().length < 5)) {
      toast.error('Please select at least one service, problem chip, or describe your issue.');
      return;
    }

    setStep(3);
  };

  // Step 3 -> Final Submit
  const handleConfirmBooking = async () => {
    if (!selectedVehicleId || !selectedSlotId || !slotCheckResult?.available || !center?.id) {
      toast.error('Required booking details are incomplete');
      return;
    }

    try {
      setSubmitting(true);
      const bookingPayload = {
        center_id: center.id,
        vehicle_id: selectedVehicleId,
        slot_id: selectedSlotId,
        service_ids: selectedServiceIds,
        problem_description: problemDescription,
        problem_categories: selectedProblemChips,
        urgency: urgency,
        problem_started: problemStarted,
        problem_frequency: problemFrequency
      };

      const res = await requestApi.book(bookingPayload);
      const createdReq = res.request;
      const reqId = createdReq?.id || createdReq?.Request_ID;

      // Upload photos if any
      if (problemPhotos.length > 0 && reqId) {
        const formData = new FormData();
        for (let photo of problemPhotos) {
          formData.append('images', photo);
        }
        try {
          await requestApi.uploadAttachments(reqId, formData);
        } catch {
          toast.error('Booking saved. The photos could not be attached.');
        }
      }

      toast.success(`Appointment request submitted! Request #${reqId} is Pending Approval.`);
      localStorage.removeItem(draftKey);
      sessionStorage.removeItem('vscms_selected_center');
      navigate(`/dashboard/bookings`);
    } catch (err) {
      const errData = err.response?.data;
      if (errData?.code === 'SLOT_FULL') {
        toast.error('Slot was just booked by another customer. Please choose an alternate slot.');
        setStep(1);
        setSlotUnavailableModalOpen(true);
      } else {
        toast.error(errData?.error || 'Failed to submit appointment request');
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Derived Review Entities
  const selectedVehicle = vehicles.find(v => v.Vehicle_ID === selectedVehicleId);
  const selectedServicesObjects = centerServices.filter(s => selectedServiceIds.includes(s.service_id));
  const selectedSlot = slots.find(s => (s.id === selectedSlotId || s.Slot_ID === selectedSlotId));
  const estimatedMin = selectedServicesObjects.reduce((acc, s) => acc + (s.price || 0), 0);
  const estimatedMax = Math.round(estimatedMin * 1.25);

  return {
    addingVehicle, center, centerServices, checkingSlot, estimatedMax, estimatedMin,
    handleAddInlineVehicle, handleConfirmBooking, handleProceedToProblem, handleProceedToReview, handleSelectSlot, handleToggleProblemChip,
    handleToggleService, handleToggleVoice, isOtherSelected, isRecording, navigate, newVehicle,
    problemDescription, problemFrequency, problemPhotos, problemStarted, selectedDate, selectedProblemChips,
    selectedServiceIds, selectedServicesObjects, selectedSlot, selectedSlotId, selectedVehicle, selectedVehicleId,
    setIsOtherSelected, setNewVehicle, setProblemDescription, setProblemFrequency, setProblemPhotos, setProblemStarted,
    setSelectedDate, setSelectedSlotId, setSelectedVehicleId, setShowAddVehicleModal, setSlotCheckResult, setSlotUnavailableModalOpen,
    setStep, setUrgency, showAddVehicleModal, slotCheckResult, slotUnavailableModalOpen, slots,
    slotsLoading, speechSupported, step, submitting, urgency, vehicles,
  };
}
