/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coffee,
  Copy,
  Delete,
  Download,
  IndianRupee,
  Lock,
  LockOpen,
  MessageCircle,
  Minus,
  Pencil,
  Plus,
  Moon,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Star,
  Sun,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  UserCheck,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';

// ============================================================================
// 1. Types & Constants
// ============================================================================

type PageId = 'student' | 'manager' | 'report';
type StudentTab = 'today' | 'weekly';
type ManagerTab = 'meals' | 'payments' | 'menu' | 'feedback';
type MealType = 'breakfast' | 'lunch' | 'dinner';
type ReplyChoice = 'yes' | 'no';
type ReportFilter = 'total' | 'breakfast' | 'lunch' | 'dinner';
type StudentListFilter = 'all' | 'yes' | 'no' | 'pending';
type PaymentStatus = 'paid' | 'partial' | 'pending';
type PaymentFilter = 'all' | PaymentStatus;
type Language = 'hinglish' | 'english';

const MEAL_ORDER: MealType[] = ['breakfast', 'lunch', 'dinner'];

interface Student {
  id: string;
  name: string;
  room: string;
}

interface DailyReplies {
  breakfast: Record<string, ReplyChoice>;
  lunch: Record<string, ReplyChoice>;
  dinner: Record<string, ReplyChoice>;
}

interface MealLog {
  cooked: number;
  leftover: number;
}

interface DailyLogs {
  breakfast?: MealLog;
  lunch?: MealLog;
  dinner?: MealLog;
}

interface StudentBilling {
  monthlyFee?: number; // undefined inherits AppData.defaultMonthlyFee from Manager Settings
  phone: string;
}

interface PaymentEntry {
  id: string;
  amount: number;
  date: string; // YYYY-MM-DD
}

interface DayMenu {
  breakfast: string;
  lunch: string;
  dinner: string;
  special: string;
  breakfastSpecial?: boolean;
  lunchSpecial?: boolean;
  dinnerSpecial?: boolean;
}

interface MealCutoffConfig {
  breakfastPrevNight: string; // HH:MM (24h), e.g. "22:00"
  lunchSameDay: string;       // HH:MM (24h), e.g. "09:00"
  dinnerSameDay: string;      // HH:MM (24h), e.g. "16:00"
}

interface MealVotingStatus {
  isOpen: boolean;
  cutoffTimeLabel: string;
  countdownText: string;
  isPrevNight: boolean;
}

type FeedbackRating = 'up' | 'down';
type FeedbackReasonKey = 'salty' | 'cold' | 'less_qty' | 'not_tasty';

const FEEDBACK_REASONS: FeedbackReasonKey[] = ['salty', 'cold', 'less_qty', 'not_tasty'];

interface MealFeedbackEntry {
  rating: FeedbackRating;
  reasons: FeedbackReasonKey[];
  note: string;
  updatedAt: string;
}

interface DailyFeedback {
  breakfast: Record<string, MealFeedbackEntry>;
  lunch: Record<string, MealFeedbackEntry>;
  dinner: Record<string, MealFeedbackEntry>;
}

const FEEDBACK_OPEN_HOUR: Record<MealType, number> = {
  breakfast: 11,
  lunch: 14,
  dinner: 21,
};

interface AppData {
  replies: Record<string, DailyReplies>;
  logs: Record<string, DailyLogs>;
  selectedStudentId: string;
  defaultMonthlyFee: number;
  studentBilling: Record<string, StudentBilling>;
  payments: Record<string, PaymentEntry[]>;
  managerUpiId: string;
  weeklyMenu: Record<number, DayMenu>;
  mealCutoffs: MealCutoffConfig;
  feedback: Record<string, DailyFeedback>;
}

const STORAGE_KEY = 'mess_meal_predictor_v1';
const LANGUAGE_STORAGE_KEY = 'mess_meal_predictor_lang_v1';
const MANAGER_PIN = '1234';
const TOTAL_STUDENTS = 30;
const INITIAL_MONTHLY_FEE_SEED = 3000;
const DEFAULT_MANAGER_UPI = 'hostelmess@upi';
const DEFAULT_MEAL_CUTOFFS: MealCutoffConfig = {
  breakfastPrevNight: '22:00',
  lunchSameDay: '09:00',
  dinnerSameDay: '16:00',
};

interface TranslationPack {
  langSwitcherAria: string;
  langHinglish: string;
  langEnglish: string;
  brandName: string;
  primaryNavAria: string;
  mobileNavAria: string;
  navStudent: string;
  navManager: string;
  navReport: string;
  navReportShort: string;
  topActionLock: string;
  topActionPin: string;
  footerLeft: string;
  footerRight: string;
  mealToggleAria: string;
  mealBreakfastShort: string;
  mealLunchShort: string;
  mealDinnerShort: string;
  mealBreakfastSub: string;
  mealLunchSub: string;
  mealDinnerSub: string;
  mealBreakfastToggle: string;
  mealLunchToggle: string;
  mealDinnerToggle: string;
  mealBreakfastFull: string;
  mealLunchFull: string;
  mealDinnerFull: string;
  allMealsTodayTitle: string;
  allMealsSuggestedShort: string;
  allMealsLoggedShort: string;
  allMealsPendingShort: string;
  platesUnit: string;
  todayWord: string;
  todaySubLabel: string;
  roomLabel: (room: string) => string;
  studentCountFraction: (index: number, total: number) => string;
  // WhatsApp reminder message template
  whatsappReminder: (mealLabel: string, menu: string, pendingCount: number) => string;
  // Student Page
  studentKickerSuffix: string;
  studentHeading: string;
  studentSubtitle: string;
  studentStep1: string;
  studentStep2: string;
  studentStep3: (mealFull: string) => string;
  studentPrevAria: string;
  studentNextAria: string;
  studentPickerSub: (room: string) => string;
  studentSavedYesShort: string;
  studentSavedNoShort: string;
  studentPendingShort: string;
  btnYes: string;
  btnNo: string;
  studentJustSaved: (name: string, mealLabel: string, choiceLabel: string) => string;
  studentSavedPrefix: (name: string) => string;
  studentSavedMiddle: string;
  studentSavedHint: string;
  studentNoReplyYet: (name: string, mealLabel: string) => string;
  tallyHeading: (mealLabel: string) => string;
  tallyProgress: (replied: number, total: number) => string;
  tallyPendingLabel: string;
  tallyNote: string;
  viewReportBtn: string;
  pickerDialogAria: string;
  pickerTitle: (total: number) => string;
  pickerSubtitle: string;
  pickerCloseAria: string;
  pickerSearchPlaceholder: string;
  pickerEmpty: string;
  statusYesShort: string;
  statusNoShort: string;
  statusPendingShort: string;
  // Manager PIN Gate
  pinTitle: string;
  pinSubtitle: string;
  pinEnteredAria: (count: number) => string;
  pinError: string;
  pinClear: string;
  pinDeleteAria: string;
  pinDemoHint: string;
  // Manager Dashboard
  managerKicker: string;
  managerTitle: string;
  managerLockBtn: string;
  countsAria: string;
  countYesLabel: string;
  countNoLabel: string;
  countNoReplyLabel: string;
  percentStudents: (pct: number) => string;
  suggestedTitle: (mealLabel: string) => string;
  suggestedSavingsNote: (saved: number) => string;
  formulaYes: string;
  formulaHalfNoReply: (count: number) => string;
  formulaBuffer: string;
  formulaTotal: string;
  fillSuggestedBtn: (count: number) => string;
  entryTitle: string;
  entryPrevSaved: (cooked: number, leftover: number) => string;
  entryNotEntered: (mealLabel: string) => string;
  cookedLabel: string;
  leftoverLabel: string;
  cookedDecAria: string;
  cookedIncAria: string;
  leftoverDecAria: string;
  leftoverIncAria: string;
  eatenLabel: string;
  wasteLabel: string;
  errorEmpty: string;
  errorInvalid: string;
  errorLeftoverExceeds: string;
  saveSuccessMsg: (mealLabel: string, cooked: number, leftover: number) => string;
  viewReportLink: string;
  updateRecordBtn: string;
  saveRecordBtn: string;
  studentsListTitle: (mealLabel: string) => string;
  filterAll: (count: number) => string;
  filterYes: (count: number) => string;
  filterNo: (count: number) => string;
  filterPending: (count: number) => string;
  studentsListEmpty: string;
  statusNoReplyFull: string;
  // Waste Report
  reportRangeText: (from: string, to: string) => string;
  reportTitle: string;
  reportFilterAria: string;
  reportTabTotal: string;
  reportTabBreakfast: string;
  reportTabLunch: string;
  reportTabDinner: string;
  mealBreakdownTitle: string;
  mealBreakdownSubtitle: string;
  mealNoDataLabel: string;
  kpiSavedTitle: string;
  kpiSavedSub: (meals: number) => string;
  kpiCookedTitle: string;
  kpiCookedSub: (eaten: number) => string;
  kpiLeftoverTitle: string;
  kpiLeftoverSub: (pct: string) => string;
  chartTitle: string;
  chartSubtitle: string;
  legendCooked: string;
  legendLeftover: string;
  readoutCooked: string;
  readoutLeftover: string;
  readoutWaste: string;
  readoutSaved: string;
  chartBarAria: (label: string, cooked: number, leftover: number) => string;
  mealsLoggedBadge: (count: number) => string;
  tableTitle: string;
  tableAddTodayBtn: string;
  colDay: string;
  colCooked: string;
  colEaten: string;
  colLeftover: string;
  colWaste: string;
  colSaved: string;
  formulaFootnote: string;
  resetConfirmPrompt: string;
  resetConfirmYes: string;
  cancelBtn: string;
  resetDemoBtn: string;
  // Payments Feature
  managerTabMeals: string;
  managerTabPayments: string;
  paymentsKpiCollected: string;
  paymentsKpiPending: string;
  paymentsKpiStudentsPending: string;
  paymentsKpiStudentsSub: (paidCount: number, total: number) => string;
  paymentsSettingsTitle: string;
  paymentsDefaultFeeLabel: string;
  paymentsDefaultFeeSaveBtn: string;
  paymentsDefaultFeeSavedMsg: (amountFormatted: string) => string;
  paymentsDefaultFeeInvalidMsg: string;
  paymentsDefaultFeeApplyAllBtn: (count: number) => string;
  paymentsDefaultFeeHelper: string;
  paymentsCustomBadge: string;
  paymentsResetToDefaultBtn: (amountFormatted: string) => string;
  paymentsUpiLabel: string;
  paymentsUpiPlaceholder: string;
  paymentsUpiSaveBtn: string;
  paymentsUpiSavedMsg: string;
  paymentsUpiInvalidMsg: string;
  paymentsDownloadCsvBtn: string;
  paymentsSearchPlaceholder: string;
  paymentsFilterAll: (count: number) => string;
  paymentsFilterPaid: (count: number) => string;
  paymentsFilterPartial: (count: number) => string;
  paymentsFilterPending: (count: number) => string;
  paymentsEmpty: string;
  paymentsFeeLabel: string;
  paymentsPaidLabel: string;
  paymentsDueLabel: string;
  statusPaid: string;
  statusPartial: string;
  statusPending: string;
  btnPaymentReceived: string;
  btnRemindWhatsapp: string;
  btnEditStudentBilling: string;
  paymentModalTitle: (name: string) => string;
  paymentAmountLabel: string;
  paymentDateLabel: string;
  paymentSaveBtn: string;
  paymentErrorAmount: string;
  paymentErrorDate: string;
  paymentHistoryTitle: string;
  paymentHistoryEmpty: string;
  paymentDeleteAria: string;
  editBillingTitle: (name: string) => string;
  editMonthlyFeeLabel: string;
  editPhoneLabel: string;
  editPhonePlaceholder: string;
  editBillingSaveBtn: string;
  editFeeError: string;
  editPhoneError: string;
  studentFeeTitle: string;
  studentPayUpiBtn: string;
  studentCopyUpiBtn: string;
  studentCopiedUpiMsg: string;
  studentFullyPaidMsg: string;
  studentNoUpiMsg: string;
  studentUpiHint: (upiId: string) => string;
  // Menu Feature
  studentTabToday: string;
  studentTabWeekly: string;
  todayMenuTitle: string;
  breakfastLabel: string;
  lunchLabel: string;
  dinnerLabel: string;
  specialBadgePrefix: string;
  specialTodayHeading: string;
  specialTodayPlaceholder: string;
  specialTodayHelper: string;
  weeklyMenuTitle: string;
  weeklyMenuSubtitle: string;
  colMenuDay: string;
  colSpecial: string;
  managerTabMenu: string;
  managerMenuSubtitle: string;
  menuSaveBtn: string;
  menuSavedMsg: string;
  menuDaySpecialPlaceholder: string;
  menuItemPlaceholder: string;
  menuEmptyDash: string;
  menuSelectDayLabel: string;
  menuCopyYesterdayBtn: string;
  menuCopiedYesterdayMsg: (dayName: string) => string;
  menuCommaPlaceholder: string;
  specialItemCheckboxLabel: string;
  menuProtectedNote: string;
  // Voting Deadlines / Cutoffs
  votingOpenBadge: string;
  votingClosedBadge: string;
  votingClosesText: (timeLabel: string, countdown: string, isPrevNight: boolean) => string;
  votingClosedBannerTitle: string;
  votingClosedBannerSub: (mealLabel: string, timeLabel: string, isPrevNight: boolean) => string;
  votingClosedLockedHint: string;
  votingClosedNoReplyHint: (mealLabel: string) => string;
  prevNightSuffix: string;
  cutoffSettingsTitle: string;
  cutoffSettingsSub: string;
  cutoffEditBtn: string;
  cutoffHideBtn: string;
  cutoffBreakfastLabel: string;
  cutoffLunchLabel: string;
  cutoffDinnerLabel: string;
  cutoffSaveBtn: string;
  cutoffResetBtn: string;
  cutoffSavedMsg: string;
  cutoffHelperText: string;
  // Food Feedback
  feedbackCardTitle: string;
  feedbackCardSub: (mealLabel: string) => string;
  feedbackOpenAtHint: (mealLabel: string, timeLabel: string) => string;
  feedbackBtnUp: string;
  feedbackBtnDown: string;
  feedbackReasonsLabel: string;
  feedbackReasonSalty: string;
  feedbackReasonCold: string;
  feedbackReasonLessQty: string;
  feedbackReasonNotTasty: string;
  feedbackNoteLabel: string;
  feedbackNotePlaceholder: string;
  feedbackSaveBtn: string;
  feedbackSavedUpMsg: string;
  feedbackSavedDownMsg: string;
  feedbackAnonymousBadge: string;
  feedbackYourSavedLabel: string;
  feedbackChangeHint: string;
  managerTabFeedback: string;
  feedbackMgrTitle: string;
  feedbackMgrAnonBanner: string;
  feedbackTodayHeading: string;
  feedbackOverallToday: string;
  feedbackSatisfactionLabel: string;
  feedbackTotalRatings: (count: number) => string;
  feedbackNoRatingsYet: string;
  feedbackTopReasonsTitle: string;
  feedbackNoComplaintsMsg: string;
  feedbackNotesTitle: string;
  feedbackNoNotesMsg: string;
  feedbackTrendTitle: string;
  feedbackTrendSub: string;
  feedbackImproveTitle: string;
  feedbackImproveSub: string;
  feedbackImproveCount: (down: number, up: number) => string;
  feedbackImproveEmpty: string;
  feedbackLast7DaysLabel: string;
}

const TRANSLATIONS: Record<Language, TranslationPack> = {
  hinglish: {
    langSwitcherAria: 'Bhasha chunein',
    langHinglish: 'Hinglish',
    langEnglish: 'English',
    brandName: 'Mess Meal Predictor',
    primaryNavAria: 'Primary navigation',
    mobileNavAria: 'Mobile navigation',
    navStudent: 'Student',
    navManager: 'Manager',
    navReport: 'Waste Report',
    navReportShort: 'Report',
    topActionLock: 'Lock Manager',
    topActionPin: 'Manager PIN',
    footerLeft: 'Mess Meal Predictor · Hostel Bhojan Bachao',
    footerRight: 'Data is browser mein localStorage mein safe hai',
    mealToggleAria: 'Meal chunein',
    mealBreakfastShort: 'Nashta',
    mealLunchShort: 'Lunch',
    mealDinnerShort: 'Dinner',
    mealBreakfastSub: 'Subah',
    mealLunchSub: 'Dopahar',
    mealDinnerSub: 'Raat',
    mealBreakfastToggle: 'Nashta · Subah',
    mealLunchToggle: 'Lunch · Dopahar',
    mealDinnerToggle: 'Dinner · Raat',
    mealBreakfastFull: 'Nashta (Subah)',
    mealLunchFull: 'Lunch (Dopahar)',
    mealDinnerFull: 'Dinner (Raat)',
    allMealsTodayTitle: 'Aaj ke teeno meals ka summary',
    allMealsSuggestedShort: 'Suggested',
    allMealsLoggedShort: 'Entry saved',
    allMealsPendingShort: 'Entry baaki',
    platesUnit: 'plates',
    todayWord: 'Aaj',
    todaySubLabel: 'Today',
    roomLabel: (room) => `Room ${room}`,
    studentCountFraction: (index, total) => `${index} / ${total} students`,
    whatsappReminder: (mealLabel, menu, pendingCount) =>
      `Namaste! Aaj ${mealLabel} (${menu}) ke liye apna reply jaldi dein — abhi ${pendingCount} students ka reply pending hai. Haan ya Nahi mark karein taaki khana waste na ho!`,
    studentKickerSuffix: 'Hostel Mess',
    studentHeading: 'Aaj khana khane aaoge?',
    studentSubtitle: 'Apna naam chunein, meal select karein, aur bas ek tap mein reply dein.',
    studentStep1: '1. Meal chunein',
    studentStep2: '2. Apna naam chunein',
    studentStep3: (mealFull) => `3. ${mealFull} ke liye reply dein`,
    studentPrevAria: 'Pichla student',
    studentNextAria: 'Agla student',
    studentPickerSub: (room) => `Room ${room} · List kholne ke liye tap karein`,
    studentSavedYesShort: 'Saved: Haan',
    studentSavedNoShort: 'Saved: Nahi',
    studentPendingShort: 'Abhi reply nahi',
    btnYes: 'Haan, aaunga',
    btnNo: 'Nahi aaunga',
    studentJustSaved: (name, mealLabel, choiceLabel) =>
      `${name} ka ${mealLabel} reply save ho gaya: ${choiceLabel}. Chahe to dobara button dabakar badal sakte hain.`,
    studentSavedPrefix: (name) => `${name} ka saved reply:`,
    studentSavedMiddle: '',
    studentSavedHint: '. Badalna ho to upar button dabayein.',
    studentNoReplyYet: (name, mealLabel) =>
      `${name} ne aaj ${mealLabel} ke liye abhi reply nahi diya hai.`,
    tallyHeading: (mealLabel) => `Aaj ${mealLabel} ka haal`,
    tallyProgress: (replied, total) => `${replied} mein se ${total} students ne reply diya hai`,
    tallyPendingLabel: 'Abhi reply nahi',
    tallyNote:
      'Ek student ek meal ke liye din mein sirf ek reply de sakta hai — aap jab chahein usse update kar sakte hain.',
    viewReportBtn: '7 Din ki Waste Report dekhein',
    pickerDialogAria: 'Apna naam chunein',
    pickerTitle: (total) => `Student chunein (${total})`,
    pickerSubtitle: 'Naam ya room number search karein',
    pickerCloseAria: 'Band karein',
    pickerSearchPlaceholder: 'Jaise Aarav ya 204...',
    pickerEmpty: 'Koi student nahi mila. Dusra naam try karein.',
    statusYesShort: 'Haan',
    statusNoShort: 'Nahi',
    statusPendingShort: 'Pending',
    pinTitle: 'Manager Login',
    pinSubtitle: 'Khane ki calculation aur plates entry ke liye 4-digit PIN daalein.',
    pinEnteredAria: (count) => `4 mein se ${count} digits enter hue`,
    pinError: 'Galat PIN! Dobara try karein (Demo PIN: 1234).',
    pinClear: 'Clear',
    pinDeleteAria: 'Digit mitayein',
    pinDemoHint: 'Demo PIN:',
    managerKicker: 'Manager Panel',
    managerTitle: 'Aaj kitni plates banayein?',
    managerLockBtn: 'Panel Lock Karein',
    countsAria: 'Aaj ka attendance count',
    countYesLabel: 'Haan (Yes)',
    countNoLabel: 'Nahi (No)',
    countNoReplyLabel: 'No Reply',
    percentStudents: (pct) => `${pct}% students`,
    suggestedTitle: (mealLabel) => `Suggested plates to cook (${mealLabel})`,
    suggestedSavingsNote: (saved) =>
      `Bina prediction ke 30 plates banani padti (${saved} plates ki bachat).`,
    formulaYes: 'Haan (Yes)',
    formulaHalfNoReply: (count) => `+ 50% of No-reply (${count})`,
    formulaBuffer: '+ 10% extra buffer',
    formulaTotal: 'Total (rounded up)',
    fillSuggestedBtn: (count) => `Ye number form mein bharein (${count})`,
    entryTitle: 'Plates Record Save Karein',
    entryPrevSaved: (cooked, leftover) => `Pehle saved: ${cooked} banayi · ${leftover} bachi`,
    entryNotEntered: (mealLabel) => `${mealLabel} ke liye abhi record enter nahi hua hai`,
    cookedLabel: 'Kitni plates banayi (Cooked)',
    leftoverLabel: 'Kitni plates bachi (Leftover)',
    cookedDecAria: 'Banayi kam karein',
    cookedIncAria: 'Banayi badhayein',
    leftoverDecAria: 'Bachi kam karein',
    leftoverIncAria: 'Bachi badhayein',
    eatenLabel: 'Khayi gayi:',
    wasteLabel: 'Waste:',
    errorEmpty: 'Dono fields mein number bharna zaroori hai.',
    errorInvalid: 'Please 0 ya usse bada valid number daalein.',
    errorLeftoverExceeds: 'Bachi hui plates banayi hui plates se zyada nahi ho sakti.',
    saveSuccessMsg: (mealLabel, cooked, leftover) =>
      `Aaj ${mealLabel} save ho gaya: ${cooked} plates banayi, ${leftover} bachi.`,
    viewReportLink: 'Report dekhein',
    updateRecordBtn: 'Record Update Karein',
    saveRecordBtn: 'Save Karein',
    studentsListTitle: (mealLabel) => `Students List (${mealLabel})`,
    filterAll: (count) => `Sab (${count})`,
    filterYes: (count) => `Haan (${count})`,
    filterNo: (count) => `Nahi (${count})`,
    filterPending: (count) => `Pending (${count})`,
    studentsListEmpty: 'Is filter mein koi student nahi hai.',
    statusNoReplyFull: 'No Reply',
    reportRangeText: (from, to) => `Pichle 7 din · ${from} se ${to}`,
    reportTitle: 'Waste Report',
    reportFilterAria: 'Report filter',
    reportTabTotal: 'Din Bhar',
    reportTabBreakfast: 'Nashta',
    reportTabLunch: 'Lunch',
    reportTabDinner: 'Dinner',
    mealBreakdownTitle: 'Meal-wise hisaab (pichle 7 din)',
    mealBreakdownSubtitle: 'Nashta, Lunch aur Dinner ka alag-alag Cooked vs Leftover.',
    mealNoDataLabel: 'Abhi entry nahi',
    kpiSavedTitle: 'Total plates saved',
    kpiSavedSub: (meals) => `30 plates/meal cooking ke muqable kam banayi (${meals} meals)`,
    kpiCookedTitle: 'Total plates banayi',
    kpiCookedSub: (eaten) => `${eaten} plates students ne khayi`,
    kpiLeftoverTitle: 'Total plates bachi',
    kpiLeftoverSub: (pct) => `Average waste: ${pct}%`,
    chartTitle: 'Cooked vs Leftover (7 din)',
    chartSubtitle: 'Kisi bhi din ke bar par tap karke us din ki poori detail dekhein.',
    legendCooked: 'Banayi (Cooked)',
    legendLeftover: 'Bachi (Leftover)',
    readoutCooked: 'Banayi:',
    readoutLeftover: 'Bachi:',
    readoutWaste: 'Waste:',
    readoutSaved: 'Saved:',
    chartBarAria: (label, cooked, leftover) => `${label}: ${cooked} banayi, ${leftover} bachi`,
    mealsLoggedBadge: (count) => `${count}/3 meal`,
    tableTitle: 'Din-ba-din hisaab',
    tableAddTodayBtn: 'Aaj ka entry karein',
    colDay: 'Din',
    colCooked: 'Banayi',
    colEaten: 'Khayi',
    colLeftover: 'Bachi',
    colWaste: 'Waste',
    colSaved: 'Saved',
    formulaFootnote:
      'Plates saved ka calculation: 30 plates/meal (bina prediction) minus actual banayi plates.',
    resetConfirmPrompt: 'Pakka reset karein?',
    resetConfirmYes: 'Haan, reset karein',
    cancelBtn: 'Cancel',
    resetDemoBtn: 'Demo data reset karein',
    managerTabMeals: 'Khana Entry',
    managerTabPayments: 'Payments',
    paymentsKpiCollected: 'Total collected',
    paymentsKpiPending: 'Total pending',
    paymentsKpiStudentsPending: 'Students pending',
    paymentsKpiStudentsSub: (paidCount, total) => `${paidCount} / ${total} students ne poori fee di`,
    paymentsSettingsTitle: 'Manager Settings',
    paymentsDefaultFeeLabel: 'Monthly fee (₹)',
    paymentsDefaultFeeSaveBtn: 'Fee Save Karein',
    paymentsDefaultFeeSavedMsg: (amountFormatted) =>
      `Default monthly fee ${amountFormatted} save ho gayi!`,
    paymentsDefaultFeeInvalidMsg: 'Sahi fee amount daalein (0 ya usse zyada).',
    paymentsDefaultFeeApplyAllBtn: (count) => `Sab par apply karein (${count} custom hatayein)`,
    paymentsDefaultFeeHelper: 'Ye fee sabhi students par default lagegi (custom fee chhod kar).',
    paymentsCustomBadge: 'Custom',
    paymentsResetToDefaultBtn: (amountFormatted) => `Default fee use karein (${amountFormatted})`,
    paymentsUpiLabel: 'Aapka UPI ID (Student payment ke liye)',
    paymentsUpiPlaceholder: 'jaise hostelmess@okaxis',
    paymentsUpiSaveBtn: 'Save UPI',
    paymentsUpiSavedMsg: 'UPI ID save ho gaya!',
    paymentsUpiInvalidMsg: 'Sahi UPI ID daalein (isme @ hona chahiye).',
    paymentsDownloadCsvBtn: 'Download CSV',
    paymentsSearchPlaceholder: 'Student naam, room ya phone search...',
    paymentsFilterAll: (count) => `Sab (${count})`,
    paymentsFilterPaid: (count) => `Paid (${count})`,
    paymentsFilterPartial: (count) => `Partial (${count})`,
    paymentsFilterPending: (count) => `Pending (${count})`,
    paymentsEmpty: 'Koi student nahi mila.',
    paymentsFeeLabel: 'Monthly Fee',
    paymentsPaidLabel: 'Paid',
    paymentsDueLabel: 'Baaki',
    statusPaid: 'Paid',
    statusPartial: 'Partial',
    statusPending: 'Pending',
    btnPaymentReceived: 'Payment mila',
    btnRemindWhatsapp: 'Remind on WhatsApp',
    btnEditStudentBilling: 'Edit',
    paymentModalTitle: (name) => `${name} — Payment mila`,
    paymentAmountLabel: 'Kitna paisa mila (₹)',
    paymentDateLabel: 'Kis din mila (Date)',
    paymentSaveBtn: 'Payment Save Karein',
    paymentErrorAmount: 'Please 0 se bada sahi amount daalein.',
    paymentErrorDate: 'Sahi date chunein.',
    paymentHistoryTitle: 'Pichle Payments',
    paymentHistoryEmpty: 'Abhi koi payment record nahi hai.',
    paymentDeleteAria: 'Payment entry hatayein',
    editBillingTitle: (name) => `${name} — Fee aur Phone`,
    editMonthlyFeeLabel: 'Monthly Fee (₹)',
    editPhoneLabel: 'Phone Number (10 digits)',
    editPhonePlaceholder: 'jaise 9876543210',
    editBillingSaveBtn: 'Update Karein',
    editFeeError: 'Sahi monthly fee daalein (0 ya zyada).',
    editPhoneError: '10 digit ka sahi mobile number daalein.',
    studentFeeTitle: 'Aapki Monthly Mess Fee',
    studentPayUpiBtn: 'UPI se pay karo',
    studentCopyUpiBtn: 'UPI Copy',
    studentCopiedUpiMsg: 'Copied!',
    studentFullyPaidMsg: 'Poori fee paid hai (₹0 baaki). Shukriya!',
    studentNoUpiMsg: 'Manager ne abhi UPI ID set nahi kiya hai.',
    studentUpiHint: (upiId) => `UPI ID: ${upiId}`,
    studentTabToday: 'Aaj ka Meal',
    studentTabWeekly: 'Weekly Menu',
    todayMenuTitle: 'Aaj ka Menu',
    breakfastLabel: 'Nashta',
    lunchLabel: 'Lunch',
    dinnerLabel: 'Dinner',
    specialBadgePrefix: 'Special',
    specialTodayHeading: 'Aaj ka Special item',
    specialTodayPlaceholder: 'Jaise Paneer Butter Masala ya Chicken Curry...',
    specialTodayHelper: 'Ye item Student page par star badge ke saath upar dikhega.',
    weeklyMenuTitle: 'Weekly Menu (Monday - Sunday)',
    weeklyMenuSubtitle: 'Poore hafte ka hostel mess menu ek nazar mein dekhein.',
    colMenuDay: 'Din',
    colSpecial: 'Special',
    managerTabMenu: 'Menu badlo',
    managerMenuSubtitle: 'Din chunein aur Breakfast, Lunch, Dinner badlein (comma se alag likhein).',
    menuSaveBtn: 'Save Karein',
    menuSavedMsg: 'Menu update ho gaya!',
    menuDaySpecialPlaceholder: 'Optional special dish naam...',
    menuItemPlaceholder: 'Items comma se alag likhein...',
    menuEmptyDash: '—',
    menuSelectDayLabel: 'Din chunein (Monday - Sunday)',
    menuCopyYesterdayBtn: 'Kal ka menu copy karein',
    menuCopiedYesterdayMsg: (dayName) => `${dayName} ka menu copy ho gaya — Save dabayein.`,
    menuCommaPlaceholder: 'Items comma se alag likhein, jaise: Aloo Paratha, Dahi, Chai',
    specialItemCheckboxLabel: 'Aaj ka Special item',
    menuProtectedNote: 'Sirf Manager (PIN protected) yahan menu badal sakta hai.',
    votingOpenBadge: 'Open',
    votingClosedBadge: 'Band',
    votingClosesText: (timeLabel, countdown, isPrevNight) =>
      isPrevNight
        ? `Voting band hogi: ${timeLabel} aaj raat (${countdown} baaki)`
        : `Voting band hogi: ${timeLabel} (${countdown} baaki)`,
    votingClosedBannerTitle: 'Voting band ho gayi',
    votingClosedBannerSub: (mealLabel, timeLabel, isPrevNight) =>
      isPrevNight
        ? `${mealLabel} ki voting pichli raat ${timeLabel} par band ho gayi.`
        : `${mealLabel} ki voting aaj ${timeLabel} par band ho gayi.`,
    votingClosedLockedHint: '. Voting band hone ke baad reply badla nahi ja sakta.',
    votingClosedNoReplyHint: (mealLabel) =>
      `${mealLabel} ke liye cutoff se pehle koi reply save nahi hua.`,
    prevNightSuffix: 'pichli raat',
    cutoffSettingsTitle: 'Voting Cutoff Times (Settings)',
    cutoffSettingsSub: 'Har meal ke liye reply band hone ka samay set karein (device local time).',
    cutoffEditBtn: 'Time Badlein',
    cutoffHideBtn: 'Band Karein',
    cutoffBreakfastLabel: 'Nashta cutoff (pichli raat)',
    cutoffLunchLabel: 'Lunch cutoff (usi din)',
    cutoffDinnerLabel: 'Dinner cutoff (usi din)',
    cutoffSaveBtn: 'Cutoff Save Karein',
    cutoffResetBtn: 'Default Set Karein',
    cutoffSavedMsg: 'Voting cutoff times save ho gaye!',
    cutoffHelperText: 'Nashta ki voting Dinner band hone ke baad agle din ke liye khulti hai.',
    feedbackCardTitle: 'Khana kaisa tha?',
    feedbackCardSub: (mealLabel) => `${mealLabel} ke baare mein anonymous feedback dein (roz ek baar, badal sakte hain).`,
    feedbackOpenAtHint: (mealLabel, timeLabel) => `${mealLabel} ka feedback ${timeLabel} ke baad khulega.`,
    feedbackBtnUp: 'Accha tha',
    feedbackBtnDown: 'Behtar ho sakta',
    feedbackReasonsLabel: 'Kya kami rahi? (chunein)',
    feedbackReasonSalty: 'Namak zyada',
    feedbackReasonCold: 'Thanda',
    feedbackReasonLessQty: 'Kam mila',
    feedbackReasonNotTasty: 'Swad nahi',
    feedbackNoteLabel: 'Koi aur baat? (optional)',
    feedbackNotePlaceholder: 'Chhota note likhein (max 120 characters)...',
    feedbackSaveBtn: 'Feedback Save Karein',
    feedbackSavedUpMsg: 'Shukriya! Aapka 👍 feedback save ho gaya.',
    feedbackSavedDownMsg: 'Shukriya! Aapka 👎 feedback save ho gaya.',
    feedbackAnonymousBadge: 'Anonymous',
    feedbackYourSavedLabel: 'Aapka saved feedback',
    feedbackChangeHint: 'Aap apna feedback kabhi bhi badal sakte hain.',
    managerTabFeedback: 'Feedback',
    feedbackMgrTitle: 'Food Feedback',
    feedbackMgrAnonBanner: 'Yeh feedback bilkul anonymous hai — sirf counts, reasons aur notes dikhte hain (student naam nahi).',
    feedbackTodayHeading: 'Aaj ka Feedback',
    feedbackOverallToday: 'Aaj ki Satisfaction',
    feedbackSatisfactionLabel: 'Satisfaction',
    feedbackTotalRatings: (count) => `${count} ratings`,
    feedbackNoRatingsYet: 'Abhi koi rating nahi',
    feedbackTopReasonsTitle: 'Sabse zyada complaints (7 din)',
    feedbackNoComplaintsMsg: 'Pichle 7 din mein koi 👎 complaint nahi aayi!',
    feedbackNotesTitle: 'Anonymous notes (7 din)',
    feedbackNoNotesMsg: 'Abhi koi anonymous note nahi hai.',
    feedbackTrendTitle: 'Pichle 7 din ka Satisfaction Trend',
    feedbackTrendSub: 'Har din ke 👍 percentage ka bar chart (teeno meals milakar).',
    feedbackImproveTitle: 'Is menu ko sudharna hai',
    feedbackImproveSub: 'Pichle 7 din mein jin menu items ko sabse zyada 👎 mile.',
    feedbackImproveCount: (down, up) => `${down} 👎 · ${up} 👍`,
    feedbackImproveEmpty: 'Bahut badhiya! Pichle 7 din mein koi menu item 👎 nahi mila.',
    feedbackLast7DaysLabel: 'Pichle 7 din',
  },
  english: {
    langSwitcherAria: 'Choose language',
    langHinglish: 'Hinglish',
    langEnglish: 'English',
    brandName: 'Mess Meal Predictor',
    primaryNavAria: 'Primary navigation',
    mobileNavAria: 'Mobile navigation',
    navStudent: 'Student',
    navManager: 'Manager',
    navReport: 'Waste Report',
    navReportShort: 'Report',
    topActionLock: 'Lock Manager',
    topActionPin: 'Manager PIN',
    footerLeft: 'Mess Meal Predictor · Save Hostel Food',
    footerRight: 'Data is saved safely in your browser localStorage',
    mealToggleAria: 'Select meal',
    mealBreakfastShort: 'Breakfast',
    mealLunchShort: 'Lunch',
    mealDinnerShort: 'Dinner',
    mealBreakfastSub: 'Morning',
    mealLunchSub: 'Midday',
    mealDinnerSub: 'Night',
    mealBreakfastToggle: 'Breakfast · Morning',
    mealLunchToggle: 'Lunch · Midday',
    mealDinnerToggle: 'Dinner · Night',
    mealBreakfastFull: 'Breakfast (Morning)',
    mealLunchFull: 'Lunch (Midday)',
    mealDinnerFull: 'Dinner (Night)',
    allMealsTodayTitle: "Today's overview — all 3 meals",
    allMealsSuggestedShort: 'Suggested',
    allMealsLoggedShort: 'Logged',
    allMealsPendingShort: 'Pending log',
    platesUnit: 'plates',
    todayWord: 'Today',
    todaySubLabel: 'Today',
    roomLabel: (room) => `Room ${room}`,
    studentCountFraction: (index, total) => `${index} / ${total} students`,
    whatsappReminder: (mealLabel, menu, pendingCount) =>
      `Hi everyone! Please submit your ${mealLabel} (${menu}) reply soon — ${pendingCount} students have not replied yet. Mark Yes or No to help prevent food waste!`,
    studentKickerSuffix: 'Hostel Mess',
    studentHeading: 'Joining for the meal today?',
    studentSubtitle: 'Pick your name, choose a meal, and reply in just one tap.',
    studentStep1: '1. Select meal',
    studentStep2: '2. Select your name',
    studentStep3: (mealFull) => `3. Reply for ${mealFull}`,
    studentPrevAria: 'Previous student',
    studentNextAria: 'Next student',
    studentPickerSub: (room) => `Room ${room} · Tap to open student list`,
    studentSavedYesShort: 'Saved: Yes',
    studentSavedNoShort: 'Saved: No',
    studentPendingShort: 'No reply yet',
    btnYes: "Yes, I'm eating",
    btnNo: "No, I'm skipping",
    studentJustSaved: (name, mealLabel, choiceLabel) =>
      `Saved ${name}'s ${mealLabel} reply: ${choiceLabel}. You can tap again anytime to change it.`,
    studentSavedPrefix: (name) => `${name}'s saved reply:`,
    studentSavedMiddle: '',
    studentSavedHint: '. Tap a button above to change it.',
    studentNoReplyYet: (name, mealLabel) =>
      `${name} has not replied for ${mealLabel} today.`,
    tallyHeading: (mealLabel) => `Today's ${mealLabel} count`,
    tallyProgress: (replied, total) => `${replied} of ${total} students have replied`,
    tallyPendingLabel: 'No reply yet',
    tallyNote:
      'Each student gets one reply per meal per day — you can update it anytime.',
    viewReportBtn: 'View 7-Day Waste Report',
    pickerDialogAria: 'Select your name',
    pickerTitle: (total) => `Select student (${total})`,
    pickerSubtitle: 'Search by name or room number',
    pickerCloseAria: 'Close',
    pickerSearchPlaceholder: 'e.g. Aarav or 204...',
    pickerEmpty: 'No student found. Try another name.',
    statusYesShort: 'Yes',
    statusNoShort: 'No',
    statusPendingShort: 'Pending',
    pinTitle: 'Manager Login',
    pinSubtitle: 'Enter the 4-digit PIN to view meal predictions and log plates.',
    pinEnteredAria: (count) => `Entered ${count} of 4 digits`,
    pinError: 'Wrong PIN! Please try again (Demo PIN: 1234).',
    pinClear: 'Clear',
    pinDeleteAria: 'Delete digit',
    pinDemoHint: 'Demo PIN:',
    managerKicker: 'Manager Panel',
    managerTitle: 'How many plates to cook today?',
    managerLockBtn: 'Lock Panel',
    countsAria: "Today's attendance counts",
    countYesLabel: 'Yes',
    countNoLabel: 'No',
    countNoReplyLabel: 'No Reply',
    percentStudents: (pct) => `${pct}% of students`,
    suggestedTitle: (mealLabel) => `Suggested plates to cook (${mealLabel})`,
    suggestedSavingsNote: (saved) =>
      `Without prediction you would cook 30 plates (${saved} plates saved).`,
    formulaYes: 'Yes replies',
    formulaHalfNoReply: (count) => `+ 50% of No-reply (${count})`,
    formulaBuffer: '+ 10% safety buffer',
    formulaTotal: 'Total (rounded up)',
    fillSuggestedBtn: (count) => `Use suggested number (${count})`,
    entryTitle: 'Save Plates Record',
    entryPrevSaved: (cooked, leftover) => `Previously saved: ${cooked} cooked · ${leftover} left over`,
    entryNotEntered: (mealLabel) => `No record entered for ${mealLabel} yet`,
    cookedLabel: 'Plates cooked',
    leftoverLabel: 'Plates left over',
    cookedDecAria: 'Decrease plates cooked',
    cookedIncAria: 'Increase plates cooked',
    leftoverDecAria: 'Decrease plates left over',
    leftoverIncAria: 'Increase plates left over',
    eatenLabel: 'Eaten:',
    wasteLabel: 'Waste:',
    errorEmpty: 'Please enter a number in both fields.',
    errorInvalid: 'Please enter a valid number of 0 or higher.',
    errorLeftoverExceeds: 'Leftover plates cannot exceed plates cooked.',
    saveSuccessMsg: (mealLabel, cooked, leftover) =>
      `Saved ${mealLabel}: ${cooked} plates cooked, ${leftover} left over.`,
    viewReportLink: 'View report',
    updateRecordBtn: 'Update Record',
    saveRecordBtn: 'Save Record',
    studentsListTitle: (mealLabel) => `Students List (${mealLabel})`,
    filterAll: (count) => `All (${count})`,
    filterYes: (count) => `Yes (${count})`,
    filterNo: (count) => `No (${count})`,
    filterPending: (count) => `Pending (${count})`,
    studentsListEmpty: 'No students match this filter.',
    statusNoReplyFull: 'No Reply',
    reportRangeText: (from, to) => `Last 7 days · ${from} to ${to}`,
    reportTitle: 'Waste Report',
    reportFilterAria: 'Report filter',
    reportTabTotal: 'Full Day',
    reportTabBreakfast: 'Breakfast',
    reportTabLunch: 'Lunch',
    reportTabDinner: 'Dinner',
    mealBreakdownTitle: 'Meal-wise breakdown (last 7 days)',
    mealBreakdownSubtitle: 'Compare Cooked vs Leftover separately for Breakfast, Lunch, and Dinner.',
    mealNoDataLabel: 'No logs yet',
    kpiSavedTitle: 'Total plates saved',
    kpiSavedSub: (meals) => `Fewer plates cooked vs 30/meal baseline (${meals} meals)`,
    kpiCookedTitle: 'Total plates cooked',
    kpiCookedSub: (eaten) => `${eaten} plates eaten by students`,
    kpiLeftoverTitle: 'Total plates left over',
    kpiLeftoverSub: (pct) => `Average waste: ${pct}%`,
    chartTitle: 'Cooked vs Leftover (7 days)',
    chartSubtitle: 'Tap any day bar to inspect the full breakdown below.',
    legendCooked: 'Cooked',
    legendLeftover: 'Leftover',
    readoutCooked: 'Cooked:',
    readoutLeftover: 'Leftover:',
    readoutWaste: 'Waste:',
    readoutSaved: 'Saved:',
    chartBarAria: (label, cooked, leftover) => `${label}: ${cooked} cooked, ${leftover} left over`,
    mealsLoggedBadge: (count) => `${count}/3 meals`,
    tableTitle: 'Day-by-day summary',
    tableAddTodayBtn: "Enter today's plates",
    colDay: 'Day',
    colCooked: 'Cooked',
    colEaten: 'Eaten',
    colLeftover: 'Leftover',
    colWaste: 'Waste',
    colSaved: 'Saved',
    formulaFootnote:
      'Plates saved calculation: 30 plates/meal (no prediction) minus actual plates cooked.',
    resetConfirmPrompt: 'Reset demo data?',
    resetConfirmYes: 'Yes, reset',
    cancelBtn: 'Cancel',
    resetDemoBtn: 'Reset demo data',
    managerTabMeals: 'Meals',
    managerTabPayments: 'Payments',
    paymentsKpiCollected: 'Total collected',
    paymentsKpiPending: 'Total pending',
    paymentsKpiStudentsPending: 'Students pending',
    paymentsKpiStudentsSub: (paidCount, total) => `${paidCount} / ${total} students fully paid`,
    paymentsSettingsTitle: 'Manager Settings',
    paymentsDefaultFeeLabel: 'Monthly fee (₹)',
    paymentsDefaultFeeSaveBtn: 'Save Fee',
    paymentsDefaultFeeSavedMsg: (amountFormatted) =>
      `Default monthly fee updated to ${amountFormatted}!`,
    paymentsDefaultFeeInvalidMsg: 'Please enter a valid fee amount (0 or more).',
    paymentsDefaultFeeApplyAllBtn: (count) => `Apply to all (${count} custom overrides)`,
    paymentsDefaultFeeHelper: 'Applies as the default fee for all students (keeps custom overrides).',
    paymentsCustomBadge: 'Custom',
    paymentsResetToDefaultBtn: (amountFormatted) => `Use default fee (${amountFormatted})`,
    paymentsUpiLabel: 'Your UPI ID (for student payments)',
    paymentsUpiPlaceholder: 'e.g. hostelmess@okaxis',
    paymentsUpiSaveBtn: 'Save UPI',
    paymentsUpiSavedMsg: 'UPI ID saved!',
    paymentsUpiInvalidMsg: 'Please enter a valid UPI ID containing @.',
    paymentsDownloadCsvBtn: 'Download CSV',
    paymentsSearchPlaceholder: 'Search student name, room, or phone...',
    paymentsFilterAll: (count) => `All (${count})`,
    paymentsFilterPaid: (count) => `Paid (${count})`,
    paymentsFilterPartial: (count) => `Partial (${count})`,
    paymentsFilterPending: (count) => `Pending (${count})`,
    paymentsEmpty: 'No students found.',
    paymentsFeeLabel: 'Monthly Fee',
    paymentsPaidLabel: 'Paid',
    paymentsDueLabel: 'Due',
    statusPaid: 'Paid',
    statusPartial: 'Partial',
    statusPending: 'Pending',
    btnPaymentReceived: 'Payment mila',
    btnRemindWhatsapp: 'Remind on WhatsApp',
    btnEditStudentBilling: 'Edit',
    paymentModalTitle: (name) => `${name} — Record Payment`,
    paymentAmountLabel: 'Amount received (₹)',
    paymentDateLabel: 'Payment date',
    paymentSaveBtn: 'Save Payment',
    paymentErrorAmount: 'Please enter a valid amount greater than 0.',
    paymentErrorDate: 'Please select a valid date.',
    paymentHistoryTitle: 'Payment History',
    paymentHistoryEmpty: 'No payments recorded yet.',
    paymentDeleteAria: 'Delete payment entry',
    editBillingTitle: (name) => `${name} — Fee & Phone`,
    editMonthlyFeeLabel: 'Monthly Fee (₹)',
    editPhoneLabel: 'Phone Number (10 digits)',
    editPhonePlaceholder: 'e.g. 9876543210',
    editBillingSaveBtn: 'Save Changes',
    editFeeError: 'Please enter a valid monthly fee (0 or higher).',
    editPhoneError: 'Please enter a valid 10-digit mobile number.',
    studentFeeTitle: 'Your Monthly Mess Fee',
    studentPayUpiBtn: 'UPI se pay karo',
    studentCopyUpiBtn: 'Copy UPI',
    studentCopiedUpiMsg: 'Copied!',
    studentFullyPaidMsg: 'All paid (₹0 due). Thank you!',
    studentNoUpiMsg: 'Manager has not set a UPI ID yet.',
    studentUpiHint: (upiId) => `UPI ID: ${upiId}`,
    studentTabToday: "Today's Meal",
    studentTabWeekly: 'Weekly Menu',
    todayMenuTitle: "Today's Menu",
    breakfastLabel: 'Breakfast',
    lunchLabel: 'Lunch',
    dinnerLabel: 'Dinner',
    specialBadgePrefix: 'Special',
    specialTodayHeading: 'Special item today',
    specialTodayPlaceholder: 'e.g. Paneer Butter Masala or Chicken Curry...',
    specialTodayHelper: 'Shown with a star badge at the top of the Student page.',
    weeklyMenuTitle: 'Weekly Menu (Monday - Sunday)',
    weeklyMenuSubtitle: 'Full week hostel mess schedule at a glance.',
    colMenuDay: 'Day',
    colSpecial: 'Special',
    managerTabMenu: 'Edit Menu',
    managerMenuSubtitle: 'Pick a day and update Breakfast, Lunch, and Dinner items (comma separated).',
    menuSaveBtn: 'Save',
    menuSavedMsg: 'Menu updated!',
    menuDaySpecialPlaceholder: 'Optional special dish name...',
    menuItemPlaceholder: 'Enter comma-separated items...',
    menuEmptyDash: '—',
    menuSelectDayLabel: 'Select day (Monday - Sunday)',
    menuCopyYesterdayBtn: "Copy yesterday's menu",
    menuCopiedYesterdayMsg: (dayName) => `Copied ${dayName}'s menu — tap Save to apply.`,
    menuCommaPlaceholder: 'Comma-separated items, e.g. Aloo Paratha, Dahi, Chai',
    specialItemCheckboxLabel: 'Special item today',
    menuProtectedNote: 'Only the Manager (PIN protected) can edit the menu here.',
    votingOpenBadge: 'Open',
    votingClosedBadge: 'Closed',
    votingClosesText: (timeLabel, countdown, isPrevNight) =>
      isPrevNight
        ? `Voting closes: ${timeLabel} tonight (${countdown} left)`
        : `Voting closes: ${timeLabel} (${countdown} left)`,
    votingClosedBannerTitle: 'Voting closed',
    votingClosedBannerSub: (mealLabel, timeLabel, isPrevNight) =>
      isPrevNight
        ? `${mealLabel} voting closed at ${timeLabel} the previous night.`
        : `${mealLabel} voting closed at ${timeLabel} today.`,
    votingClosedLockedHint: '. Replies cannot be changed after the cutoff.',
    votingClosedNoReplyHint: (mealLabel) =>
      `No reply was saved for ${mealLabel} before the cutoff.`,
    prevNightSuffix: 'prev night',
    cutoffSettingsTitle: 'Voting Cutoff Times (Settings)',
    cutoffSettingsSub: 'Set when replies close for each meal (device local time).',
    cutoffEditBtn: 'Edit Times',
    cutoffHideBtn: 'Hide',
    cutoffBreakfastLabel: 'Breakfast cutoff (previous night)',
    cutoffLunchLabel: 'Lunch cutoff (same day)',
    cutoffDinnerLabel: 'Dinner cutoff (same day)',
    cutoffSaveBtn: 'Save Cutoffs',
    cutoffResetBtn: 'Reset Defaults',
    cutoffSavedMsg: 'Voting cutoff times updated!',
    cutoffHelperText: 'Breakfast voting opens after Dinner closes for the next morning.',
    feedbackCardTitle: 'How was the food?',
    feedbackCardSub: (mealLabel) => `Share anonymous feedback for ${mealLabel} (one per day, editable anytime).`,
    feedbackOpenAtHint: (mealLabel, timeLabel) => `Feedback for ${mealLabel} opens after ${timeLabel}.`,
    feedbackBtnUp: 'Good',
    feedbackBtnDown: 'Not good',
    feedbackReasonsLabel: 'What went wrong? (pick any)',
    feedbackReasonSalty: 'Too salty',
    feedbackReasonCold: 'Cold',
    feedbackReasonLessQty: 'Less quantity',
    feedbackReasonNotTasty: 'Not tasty',
    feedbackNoteLabel: 'Anything else? (optional)',
    feedbackNotePlaceholder: 'Write a short note (max 120 characters)...',
    feedbackSaveBtn: 'Save Feedback',
    feedbackSavedUpMsg: 'Thanks! Your 👍 feedback has been saved.',
    feedbackSavedDownMsg: 'Thanks! Your 👎 feedback has been saved.',
    feedbackAnonymousBadge: 'Anonymous',
    feedbackYourSavedLabel: 'Your saved feedback',
    feedbackChangeHint: 'You can update your feedback anytime.',
    managerTabFeedback: 'Feedback',
    feedbackMgrTitle: 'Food Feedback',
    feedbackMgrAnonBanner: 'All feedback is completely anonymous — only counts, reasons, and notes are shown (no student names).',
    feedbackTodayHeading: "Today's Feedback",
    feedbackOverallToday: "Today's Satisfaction",
    feedbackSatisfactionLabel: 'Satisfaction',
    feedbackTotalRatings: (count) => `${count} ratings`,
    feedbackNoRatingsYet: 'No ratings yet',
    feedbackTopReasonsTitle: 'Top complaint reasons (7 days)',
    feedbackNoComplaintsMsg: 'No 👎 complaints over the last 7 days!',
    feedbackNotesTitle: 'Anonymous notes (7 days)',
    feedbackNoNotesMsg: 'No anonymous notes yet.',
    feedbackTrendTitle: "Last 7 days' Satisfaction Trend",
    feedbackTrendSub: 'Daily 👍 percentage across Breakfast, Lunch, and Dinner.',
    feedbackImproveTitle: 'Items to improve',
    feedbackImproveSub: 'Menu items with the most 👎 ratings over the last 7 days.',
    feedbackImproveCount: (down, up) => `${down} 👎 · ${up} 👍`,
    feedbackImproveEmpty: 'Great job! No menu items received 👎 in the last 7 days.',
    feedbackLast7DaysLabel: 'Last 7 days',
  },
};

function loadLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return saved === 'english' ? 'english' : 'hinglish';
  } catch {
    return 'hinglish';
  }
}

const STUDENTS: Student[] = [
  { id: 's01', name: 'Aarav Sharma', room: '101' },
  { id: 's02', name: 'Priya Verma', room: '102' },
  { id: 's03', name: 'Rohan Patel', room: '103' },
  { id: 's04', name: 'Ananya Singh', room: '104' },
  { id: 's05', name: 'Kabir Gupta', room: '105' },
  { id: 's06', name: 'Sneha Nair', room: '106' },
  { id: 's07', name: 'Vikram Reddy', room: '107' },
  { id: 's08', name: 'Meera Iyer', room: '108' },
  { id: 's09', name: 'Arjun Mehta', room: '109' },
  { id: 's10', name: 'Pooja Joshi', room: '110' },
  { id: 's11', name: 'Siddharth Rao', room: '201' },
  { id: 's12', name: 'Kavya Menon', room: '202' },
  { id: 's13', name: 'Aditya Kumar', room: '203' },
  { id: 's14', name: 'Divya Desai', room: '204' },
  { id: 's15', name: 'Nikhil Bansal', room: '205' },
  { id: 's16', name: 'Riya Malhotra', room: '206' },
  { id: 's17', name: 'Karan Chawla', room: '207' },
  { id: 's18', name: 'Neha Tiwari', room: '208' },
  { id: 's19', name: 'Rahul Yadav', room: '209' },
  { id: 's20', name: 'Tanvi Kulkarni', room: '210' },
  { id: 's21', name: 'Aman Mishra', room: '301' },
  { id: 's22', name: 'Shreya Chatterjee', room: '302' },
  { id: 's23', name: 'Yash Thakur', room: '303' },
  { id: 's24', name: 'Ishita Saxena', room: '304' },
  { id: 's25', name: 'Deepak Pandey', room: '305' },
  { id: 's26', name: 'Simran Kaur', room: '306' },
  { id: 's27', name: 'Harsh Agarwal', room: '307' },
  { id: 's28', name: 'Kriti Sinha', room: '308' },
  { id: 's29', name: 'Varun Dubey', room: '309' },
  { id: 's30', name: 'Aditi Chauhan', room: '310' },
];

const WEEK_DAYS_MON_TO_SUN: Array<{ dayIndex: number; name: string }> = [
  { dayIndex: 1, name: 'Monday' },
  { dayIndex: 2, name: 'Tuesday' },
  { dayIndex: 3, name: 'Wednesday' },
  { dayIndex: 4, name: 'Thursday' },
  { dayIndex: 5, name: 'Friday' },
  { dayIndex: 6, name: 'Saturday' },
  { dayIndex: 0, name: 'Sunday' },
];

const DEFAULT_WEEKLY_MENU: Record<number, DayMenu> = {
  1: {
    breakfast: 'Aloo Paratha, Dahi, Chai',
    lunch: 'Rajma Chawal, Roti, Salad',
    dinner: 'Paneer Bhurji, Dal Tadka, Roti',
    special: 'Paneer Bhurji',
    breakfastSpecial: false,
    lunchSpecial: false,
    dinnerSpecial: true,
  },
  2: {
    breakfast: 'Poha, Jalebi, Chai',
    lunch: 'Kadhi Pakora, Rice, Bhindi',
    dinner: 'Mix Veg, Arhar Dal, 4 Roti',
    special: 'Gajar Halwa',
    breakfastSpecial: true,
    lunchSpecial: false,
    dinnerSpecial: false,
  },
  3: {
    breakfast: 'Idli Sambar, Coconut Chutney',
    lunch: 'Dal Fry, Rice, Aloo Matar',
    dinner: 'Chana Masala, Pulao, Roti',
    special: 'Chicken Curry / Veg Pulao',
    breakfastSpecial: false,
    lunchSpecial: false,
    dinnerSpecial: true,
  },
  4: {
    breakfast: 'Upma, Banana, Chai',
    lunch: 'Sambar Rice, Cabbage Poriyal, Roti',
    dinner: 'Shahi Paneer, Dal, Jeera Rice',
    special: 'Shahi Paneer',
    breakfastSpecial: false,
    lunchSpecial: false,
    dinnerSpecial: true,
  },
  5: {
    breakfast: 'Poori Sabji, Chai',
    lunch: 'Dal Tadka, Rice, Aloo Jeera',
    dinner: 'Matar Paneer, Roti, Kheer',
    special: 'Matar Paneer',
    breakfastSpecial: false,
    lunchSpecial: false,
    dinnerSpecial: true,
  },
  6: {
    breakfast: 'Masala Dosa, Chutney, Chai',
    lunch: 'Khichdi, Kadhi, Papad, Salad',
    dinner: 'Veg Biryani, Raita, Dal Fry',
    special: 'Veg Biryani',
    breakfastSpecial: false,
    lunchSpecial: false,
    dinnerSpecial: true,
  },
  0: {
    breakfast: 'Bread Omelette / Toast, Chai',
    lunch: 'Chole Bhature, Jeera Rice, Raita',
    dinner: 'Dal Makhani, Roti, Aloo Gobhi',
    special: 'Chole Bhature',
    breakfastSpecial: false,
    lunchSpecial: true,
    dinnerSpecial: false,
  },
};

function cloneDefaultMenu(): Record<number, DayMenu> {
  const copy: Record<number, DayMenu> = {};
  for (let d = 0; d < 7; d++) {
    copy[d] = { ...DEFAULT_WEEKLY_MENU[d] };
  }
  return copy;
}

// ============================================================================
// 2. Helper Functions (Dates, Prediction Math, Demo Data)
// ============================================================================

function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDateDaysAgo(daysAgo: number): Date {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return d;
}

function formatShortDate(date: Date, includeYear = false): string {
  const opts: Intl.DateTimeFormatOptions = includeYear
    ? { day: 'numeric', month: 'short', year: 'numeric' }
    : { day: 'numeric', month: 'short' };
  return date.toLocaleDateString('en-IN', opts);
}

function formatWeekday(date: Date): string {
  return date.toLocaleDateString('en-IN', { weekday: 'short' });
}

function calculateSuggestion(yesCount: number, noReplyCount: number) {
  const halfNoReply = noReplyCount * 0.5;
  const expected = yesCount + halfNoReply;
  const buffer = expected * 0.1;
  const suggested = Math.ceil(expected + buffer);
  return {
    halfNoReply,
    expected,
    buffer,
    suggested,
  };
}

function createEmptyDailyReplies(): DailyReplies {
  return { breakfast: {}, lunch: {}, dinner: {} };
}

function createEmptyDailyFeedback(): DailyFeedback {
  return { breakfast: {}, lunch: {}, dinner: {} };
}

function isFeedbackOpen(meal: MealType, now: Date): boolean {
  return now.getHours() >= FEEDBACK_OPEN_HOUR[meal];
}

function formatFeedbackOpenTime(meal: MealType): string {
  const hour = FEEDBACK_OPEN_HOUR[meal];
  return formatTime12h(`${String(hour).padStart(2, '0')}:00`);
}

function getFeedbackReasonLabel(reason: FeedbackReasonKey, t: TranslationPack): string {
  switch (reason) {
    case 'salty':
      return t.feedbackReasonSalty;
    case 'cold':
      return t.feedbackReasonCold;
    case 'less_qty':
      return t.feedbackReasonLessQty;
    case 'not_tasty':
      return t.feedbackReasonNotTasty;
  }
}

function createDemoFeedback(): Record<string, DailyFeedback> {
  const feedback: Record<string, DailyFeedback> = {};
  const sampleNotes: string[] = [
    'Thoda garam serve kar sakte hain.',
    'Dal mein namak kam karein please.',
    'Sabzi ki quantity thodi aur chahiye thi.',
    'Roti thandi ho gayi thi 9 PM ke baad.',
    'Aaj thoda bland laga, tadka better ho sakta tha.',
    'Serving size thoda badha dijiye.',
  ];

  // Seed last 6 days for all 3 meals; for today seed only meals whose feedback time has passed.
  const plans: Array<{
    daysAgo: number;
    breakfast: { up: number; down: number; reasons: FeedbackReasonKey[] };
    lunch: { up: number; down: number; reasons: FeedbackReasonKey[] };
    dinner: { up: number; down: number; reasons: FeedbackReasonKey[] };
  }> = [
    {
      daysAgo: 6,
      breakfast: { up: 10, down: 4, reasons: ['cold', 'not_tasty'] },
      lunch: { up: 11, down: 3, reasons: ['salty'] },
      dinner: { up: 9, down: 5, reasons: ['cold', 'less_qty'] },
    },
    {
      daysAgo: 5,
      breakfast: { up: 12, down: 2, reasons: ['less_qty'] },
      lunch: { up: 10, down: 4, reasons: ['salty', 'not_tasty'] },
      dinner: { up: 11, down: 3, reasons: ['cold'] },
    },
    {
      daysAgo: 4,
      breakfast: { up: 13, down: 1, reasons: ['cold'] },
      lunch: { up: 12, down: 2, reasons: ['less_qty'] },
      dinner: { up: 8, down: 6, reasons: ['not_tasty', 'salty', 'cold'] },
    },
    {
      daysAgo: 3,
      breakfast: { up: 9, down: 4, reasons: ['cold', 'less_qty'] },
      lunch: { up: 13, down: 2, reasons: ['salty'] },
      dinner: { up: 12, down: 2, reasons: ['cold'] },
    },
    {
      daysAgo: 2,
      breakfast: { up: 14, down: 2, reasons: ['not_tasty'] },
      lunch: { up: 11, down: 3, reasons: ['salty', 'cold'] },
      dinner: { up: 13, down: 2, reasons: ['less_qty'] },
    },
    {
      daysAgo: 1,
      breakfast: { up: 15, down: 1, reasons: ['cold'] },
      lunch: { up: 12, down: 2, reasons: ['salty'] },
      dinner: { up: 10, down: 4, reasons: ['not_tasty', 'less_qty'] },
    },
    {
      daysAgo: 0,
      breakfast: { up: 11, down: 2, reasons: ['cold', 'less_qty'] },
      lunch: { up: 10, down: 3, reasons: ['salty', 'not_tasty'] },
      dinner: { up: 9, down: 2, reasons: ['cold'] },
    },
  ];

  const now = new Date();
  let noteCursor = 0;

  plans.forEach((plan, pIdx) => {
    const date = getDateDaysAgo(plan.daysAgo);
    const key = toDateKey(date);
    const dayEntry = createEmptyDailyFeedback();

    MEAL_ORDER.forEach((meal, mIdx) => {
      if (plan.daysAgo === 0 && !isFeedbackOpen(meal, now)) {
        return;
      }
      const cfg = plan[meal];
      const offset = (pIdx * 5 + mIdx * 3) % (STUDENTS.length - 1);
      // Skip s01 on today so the default demo student can try submitting fresh feedback
      const pool = plan.daysAgo === 0 ? STUDENTS.slice(1) : STUDENTS;
      for (let i = 0; i < cfg.up; i++) {
        const student = pool[(offset + i) % pool.length];
        dayEntry[meal][student.id] = {
          rating: 'up',
          reasons: [],
          note: '',
          updatedAt: date.toISOString(),
        };
      }
      for (let j = 0; j < cfg.down; j++) {
        const student = pool[(offset + cfg.up + j) % pool.length];
        const primaryReason = cfg.reasons[j % cfg.reasons.length];
        const secondaryReason =
          j % 2 === 1 && cfg.reasons.length > 1
            ? cfg.reasons[(j + 1) % cfg.reasons.length]
            : null;
        const reasons: FeedbackReasonKey[] =
          secondaryReason && secondaryReason !== primaryReason
            ? [primaryReason, secondaryReason]
            : [primaryReason];
        const addNote = (pIdx + mIdx + j) % 4 === 0;
        const note = addNote ? sampleNotes[noteCursor++ % sampleNotes.length] : '';
        dayEntry[meal][student.id] = {
          rating: 'down',
          reasons,
          note,
          updatedAt: date.toISOString(),
        };
      }
    });

    feedback[key] = dayEntry;
  });

  return feedback;
}

function parseTimeHHMM(value: string, fallback: string): { hours: number; minutes: number } {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value.trim());
  const source = match ? value.trim() : fallback;
  const [h, m] = source.split(':').map(Number);
  return { hours: h, minutes: m };
}

function formatTime12h(hhmm: string, fallback = '09:00'): string {
  const { hours, minutes } = parseTimeHHMM(hhmm, fallback);
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const h12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${h12}:${String(minutes).padStart(2, '0')} ${suffix}`;
}

function formatCountdown(msRemaining: number): string {
  const totalMinutes = Math.max(1, Math.ceil(msRemaining / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0 && minutes > 0) return `${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h`;
  return `${minutes}m`;
}

function getMealVotingStatus(
  meal: MealType,
  now: Date,
  cutoffs: MealCutoffConfig
): MealVotingStatus {
  const makeTodayAt = (hhmm: string, fallback: string) => {
    const { hours, minutes } = parseTimeHHMM(hhmm, fallback);
    const d = new Date(now);
    d.setHours(hours, minutes, 0, 0);
    return d;
  };

  if (meal === 'lunch') {
    const cutoff = makeTodayAt(cutoffs.lunchSameDay, DEFAULT_MEAL_CUTOFFS.lunchSameDay);
    const isOpen = now.getTime() < cutoff.getTime();
    return {
      isOpen,
      cutoffTimeLabel: formatTime12h(cutoffs.lunchSameDay, DEFAULT_MEAL_CUTOFFS.lunchSameDay),
      countdownText: isOpen ? formatCountdown(cutoff.getTime() - now.getTime()) : '',
      isPrevNight: false,
    };
  }

  if (meal === 'dinner') {
    const cutoff = makeTodayAt(cutoffs.dinnerSameDay, DEFAULT_MEAL_CUTOFFS.dinnerSameDay);
    const isOpen = now.getTime() < cutoff.getTime();
    return {
      isOpen,
      cutoffTimeLabel: formatTime12h(cutoffs.dinnerSameDay, DEFAULT_MEAL_CUTOFFS.dinnerSameDay),
      countdownText: isOpen ? formatCountdown(cutoff.getTime() - now.getTime()) : '',
      isPrevNight: false,
    };
  }

  // Breakfast closes the previous night (default 10:00 PM).
  // After Dinner cutoff, voting opens for the next morning's Breakfast until tonight's cutoff.
  const dinnerCutoff = makeTodayAt(cutoffs.dinnerSameDay, DEFAULT_MEAL_CUTOFFS.dinnerSameDay);
  const breakfastCutoffTonight = makeTodayAt(
    cutoffs.breakfastPrevNight,
    DEFAULT_MEAL_CUTOFFS.breakfastPrevNight
  );
  const isEveningWindow = now.getTime() >= dinnerCutoff.getTime();
  const isOpen = isEveningWindow && now.getTime() < breakfastCutoffTonight.getTime();
  return {
    isOpen,
    cutoffTimeLabel: formatTime12h(
      cutoffs.breakfastPrevNight,
      DEFAULT_MEAL_CUTOFFS.breakfastPrevNight
    ),
    countdownText: isOpen
      ? formatCountdown(breakfastCutoffTonight.getTime() - now.getTime())
      : '',
    isPrevNight: true,
  };
}

function getAllMealStatuses(
  now: Date,
  cutoffs: MealCutoffConfig
): Record<MealType, MealVotingStatus> {
  return {
    breakfast: getMealVotingStatus('breakfast', now, cutoffs),
    lunch: getMealVotingStatus('lunch', now, cutoffs),
    dinner: getMealVotingStatus('dinner', now, cutoffs),
  };
}

function getDefaultMealByTime(
  date: Date = new Date(),
  cutoffs: MealCutoffConfig = DEFAULT_MEAL_CUTOFFS
): MealType {
  // Prefer the next currently open meal in daily sequence: Lunch -> Dinner -> Breakfast
  if (getMealVotingStatus('lunch', date, cutoffs).isOpen) return 'lunch';
  if (getMealVotingStatus('dinner', date, cutoffs).isOpen) return 'dinner';
  if (getMealVotingStatus('breakfast', date, cutoffs).isOpen) return 'breakfast';
  // If all voting windows are closed for today, show the upcoming meal (Breakfast)
  return 'breakfast';
}

function buildMealReplies(yesCount: number, noCount: number, seedOffset: number): Record<string, ReplyChoice> {
  const result: Record<string, ReplyChoice> = {};
  for (let i = 0; i < yesCount + noCount && i < STUDENTS.length; i++) {
    const idx = (i + seedOffset) % STUDENTS.length;
    result[STUDENTS[idx].id] = i < yesCount ? 'yes' : 'no';
  }
  return result;
}

function createDemoBilling(): Record<string, StudentBilling> {
  const billing: Record<string, StudentBilling> = {};
  STUDENTS.forEach((student, idx) => {
    const suffix = String(1 + idx).padStart(2, '0');
    billing[student.id] = {
      phone: `98765432${suffix}`,
    };
  });
  return billing;
}

function createDemoPayments(
  billing: Record<string, StudentBilling>,
  defaultMonthlyFee: number
): Record<string, PaymentEntry[]> {
  const payments: Record<string, PaymentEntry[]> = {};
  const today = toDateKey(getDateDaysAgo(0));
  const twoDaysAgo = toDateKey(getDateDaysAgo(2));
  const fourDaysAgo = toDateKey(getDateDaysAgo(4));
  const sixDaysAgo = toDateKey(getDateDaysAgo(6));

  STUDENTS.forEach((student, idx) => {
    const fee = billing[student.id]?.monthlyFee ?? defaultMonthlyFee;
    const mod = idx % 5;
    if (mod === 0 || mod === 1) {
      // Paid in full
      payments[student.id] = [
        { id: `p-${student.id}-1`, amount: fee, date: idx % 2 === 0 ? sixDaysAgo : fourDaysAgo },
      ];
    } else if (mod === 2) {
      // Partial payment
      payments[student.id] = [
        { id: `p-${student.id}-1`, amount: 1500, date: twoDaysAgo },
      ];
    } else if (mod === 3 && idx % 6 === 3) {
      // Partial two installments
      payments[student.id] = [
        { id: `p-${student.id}-1`, amount: 1000, date: sixDaysAgo },
        { id: `p-${student.id}-2`, amount: 1000, date: today },
      ];
    } else {
      // Pending (₹0 paid)
      payments[student.id] = [];
    }
  });
  return payments;
}

function formatINR(amount: number): string {
  return `₹${Math.max(0, Math.round(amount)).toLocaleString('en-IN')}`;
}

function sanitizePhoneForWhatsApp(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  if (digits.length > 10 && digits.startsWith('91')) return digits;
  return digits;
}

function buildWhatsAppReminderUrl(
  phone: string,
  studentName: string,
  dueAmount: number,
  monthName: string,
  upiId: string
): string {
  const waPhone = sanitizePhoneForWhatsApp(phone);
  const upiText = upiId.trim() ? ` Kripya UPI ID ${upiId.trim()} par payment kar dein.` : '';
  const msg = `Namaste ${studentName}, aapki ${monthName} hostel mess fee ke ₹${dueAmount} baaki hain.${upiText} Dhanyawad!`;
  return `https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`;
}

function buildUpiPaymentUrl(
  upiId: string,
  amount: number,
  studentName: string,
  monthName: string
): string {
  const note = `Mess Fee ${monthName} - ${studentName}`;
  return `upi://pay?pa=${encodeURIComponent(upiId.trim())}&pn=${encodeURIComponent('Hostel Mess')}&am=${encodeURIComponent(String(amount))}&cu=INR&tn=${encodeURIComponent(note)}`;
}

function csvSafeCell(value: string | number): string {
  let str = String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

function getStudentPaymentSummary(
  studentId: string,
  billingMap: Record<string, StudentBilling>,
  paymentsMap: Record<string, PaymentEntry[]>,
  defaultMonthlyFee: number
) {
  const billing = billingMap[studentId] ?? { phone: '' };
  const hasCustomFee =
    typeof billing.monthlyFee === 'number' && Number.isFinite(billing.monthlyFee);
  const safeDefault = Math.max(0, Number.isFinite(defaultMonthlyFee) ? defaultMonthlyFee : 0);
  const fee = hasCustomFee ? Math.max(0, billing.monthlyFee!) : safeDefault;
  const entries = paymentsMap[studentId] ?? [];
  const paid = entries.reduce((sum, entry) => sum + (Number.isFinite(entry.amount) ? entry.amount : 0), 0);
  const baaki = Math.max(0, fee - paid);
  let status: PaymentStatus = 'pending';
  if (baaki === 0) status = 'paid';
  else if (paid > 0) status = 'partial';

  const lastDate =
    entries.length > 0
      ? [...entries].sort((a, b) => b.date.localeCompare(a.date))[0].date
      : '';

  return {
    fee,
    isCustomFee: hasCustomFee,
    phone: billing.phone,
    paid,
    baaki,
    status,
    entries,
    lastDate,
  };
}

function createDemoData(): AppData {
  const replies: Record<string, DailyReplies> = {};
  const logs: Record<string, DailyLogs> = {};

  // Past 6 completed days (all 3 meals logged) + today (breakfast & lunch logged, dinner open for live testing)
  const historyPlans: Array<{
    daysAgo: number;
    breakfast: { yes: number; no: number; cooked: number; leftover: number };
    lunch: { yes: number; no: number; cooked: number; leftover: number };
    dinner?: { yes: number; no: number; cooked: number; leftover: number };
    dinnerRepliesOnly?: { yes: number; no: number };
  }> = [
    {
      daysAgo: 6,
      breakfast: { yes: 19, no: 5, cooked: 24, leftover: 2 },
      lunch: { yes: 18, no: 6, cooked: 24, leftover: 3 },
      dinner: { yes: 17, no: 7, cooked: 23, leftover: 2 },
    },
    {
      daysAgo: 5,
      breakfast: { yes: 21, no: 4, cooked: 25, leftover: 1 },
      lunch: { yes: 20, no: 5, cooked: 25, leftover: 2 },
      dinner: { yes: 16, no: 8, cooked: 22, leftover: 2 },
    },
    {
      daysAgo: 4,
      breakfast: { yes: 18, no: 7, cooked: 22, leftover: 2 },
      lunch: { yes: 17, no: 8, cooked: 22, leftover: 1 },
      dinner: { yes: 19, no: 6, cooked: 24, leftover: 3 },
    },
    {
      daysAgo: 3,
      breakfast: { yes: 16, no: 8, cooked: 21, leftover: 1 },
      lunch: { yes: 15, no: 9, cooked: 20, leftover: 1 },
      dinner: { yes: 16, no: 8, cooked: 21, leftover: 2 },
    },
    {
      daysAgo: 2,
      breakfast: { yes: 20, no: 5, cooked: 24, leftover: 1 },
      lunch: { yes: 19, no: 6, cooked: 24, leftover: 2 },
      dinner: { yes: 18, no: 7, cooked: 23, leftover: 1 },
    },
    {
      daysAgo: 1,
      breakfast: { yes: 18, no: 6, cooked: 23, leftover: 1 },
      lunch: { yes: 17, no: 7, cooked: 22, leftover: 1 },
      dinner: { yes: 15, no: 9, cooked: 20, leftover: 1 },
    },
    {
      daysAgo: 0,
      breakfast: { yes: 17, no: 6, cooked: 22, leftover: 1 },
      lunch: { yes: 16, no: 7, cooked: 22, leftover: 1 },
      dinnerRepliesOnly: { yes: 15, no: 6 },
    },
  ];

  historyPlans.forEach((plan, index) => {
    const key = toDateKey(getDateDaysAgo(plan.daysAgo));
    replies[key] = {
      breakfast: buildMealReplies(plan.breakfast.yes, plan.breakfast.no, index * 2 + 1),
      lunch: buildMealReplies(plan.lunch.yes, plan.lunch.no, index * 3),
      dinner: plan.dinner
        ? buildMealReplies(plan.dinner.yes, plan.dinner.no, index * 5 + 2)
        : buildMealReplies(plan.dinnerRepliesOnly!.yes, plan.dinnerRepliesOnly!.no, 7),
    };

    logs[key] = {
      breakfast: { cooked: plan.breakfast.cooked, leftover: plan.breakfast.leftover },
      lunch: { cooked: plan.lunch.cooked, leftover: plan.lunch.leftover },
      ...(plan.dinner
        ? { dinner: { cooked: plan.dinner.cooked, leftover: plan.dinner.leftover } }
        : {}),
    };
  });

  const defaultMonthlyFee = INITIAL_MONTHLY_FEE_SEED;
  const studentBilling = createDemoBilling();
  const payments = createDemoPayments(studentBilling, defaultMonthlyFee);

  return {
    replies,
    logs,
    selectedStudentId: STUDENTS[0].id,
    defaultMonthlyFee,
    studentBilling,
    payments,
    managerUpiId: DEFAULT_MANAGER_UPI,
    weeklyMenu: cloneDefaultMenu(),
    mealCutoffs: { ...DEFAULT_MEAL_CUTOFFS },
    feedback: createDemoFeedback(),
  };
}

function loadAppData(): AppData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = createDemoData();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as Partial<AppData>;
    if (!parsed || typeof parsed !== 'object' || !parsed.replies || !parsed.logs) {
      throw new Error('Invalid localStorage shape');
    }
    const savedDefaultFee =
      typeof parsed.defaultMonthlyFee === 'number' &&
      Number.isFinite(parsed.defaultMonthlyFee) &&
      parsed.defaultMonthlyFee >= 0
        ? Math.round(parsed.defaultMonthlyFee)
        : INITIAL_MONTHLY_FEE_SEED;

    const defaultBilling = createDemoBilling();
    const mergedBilling: Record<string, StudentBilling> = { ...defaultBilling };
    if (parsed.studentBilling && typeof parsed.studentBilling === 'object') {
      for (const student of STUDENTS) {
        const existing = parsed.studentBilling[student.id];
        if (existing && typeof existing === 'object') {
          // If an older snapshot stored the exact same fee as defaultMonthlyFee,
          // let the student inherit Settings defaultMonthlyFee cleanly.
          const hasValidCustom =
            typeof existing.monthlyFee === 'number' &&
            Number.isFinite(existing.monthlyFee) &&
            existing.monthlyFee >= 0 &&
            (typeof parsed.defaultMonthlyFee === 'number' ||
              existing.monthlyFee !== INITIAL_MONTHLY_FEE_SEED);
          mergedBilling[student.id] = {
            ...(hasValidCustom ? { monthlyFee: Math.round(existing.monthlyFee!) } : {}),
            phone:
              typeof existing.phone === 'string'
                ? existing.phone
                : defaultBilling[student.id].phone,
          };
        }
      }
    }

    const payments =
      parsed.payments && typeof parsed.payments === 'object'
        ? parsed.payments
        : createDemoPayments(mergedBilling, savedDefaultFee);

    const mergedMenu = cloneDefaultMenu();
    if (parsed.weeklyMenu && typeof parsed.weeklyMenu === 'object') {
      for (let d = 0; d < 7; d++) {
        const savedDay = parsed.weeklyMenu[d];
        if (savedDay && typeof savedDay === 'object') {
          mergedMenu[d] = {
            breakfast: typeof savedDay.breakfast === 'string' ? savedDay.breakfast : DEFAULT_WEEKLY_MENU[d].breakfast,
            lunch: typeof savedDay.lunch === 'string' ? savedDay.lunch : DEFAULT_WEEKLY_MENU[d].lunch,
            dinner: typeof savedDay.dinner === 'string' ? savedDay.dinner : DEFAULT_WEEKLY_MENU[d].dinner,
            special: typeof savedDay.special === 'string' ? savedDay.special : DEFAULT_WEEKLY_MENU[d].special,
            breakfastSpecial: typeof savedDay.breakfastSpecial === 'boolean' ? savedDay.breakfastSpecial : false,
            lunchSpecial: typeof savedDay.lunchSpecial === 'boolean' ? savedDay.lunchSpecial : false,
            dinnerSpecial: typeof savedDay.dinnerSpecial === 'boolean' ? savedDay.dinnerSpecial : false,
          };
        }
      }
    }

    // Backfill breakfast replies & logs cleanly for existing 2-meal localStorage snapshots
    const fallbackDemo = createDemoData();
    const migratedReplies: Record<string, DailyReplies> = {};
    for (const [dateKey, dayVal] of Object.entries(parsed.replies)) {
      if (dayVal && typeof dayVal === 'object') {
        migratedReplies[dateKey] = {
          breakfast:
            dayVal.breakfast && typeof dayVal.breakfast === 'object'
              ? dayVal.breakfast
              : fallbackDemo.replies[dateKey]?.breakfast ?? {},
          lunch: dayVal.lunch && typeof dayVal.lunch === 'object' ? dayVal.lunch : {},
          dinner: dayVal.dinner && typeof dayVal.dinner === 'object' ? dayVal.dinner : {},
        };
      }
    }
    const migratedLogs: Record<string, DailyLogs> = {};
    for (const [dateKey, dayLog] of Object.entries(parsed.logs)) {
      if (dayLog && typeof dayLog === 'object') {
        migratedLogs[dateKey] = {
          breakfast: dayLog.breakfast ?? fallbackDemo.logs[dateKey]?.breakfast,
          lunch: dayLog.lunch,
          dinner: dayLog.dinner,
        };
      }
    }

    return {
      replies: migratedReplies,
      logs: migratedLogs,
      selectedStudentId:
        typeof parsed.selectedStudentId === 'string' &&
        STUDENTS.some((s) => s.id === parsed.selectedStudentId)
          ? parsed.selectedStudentId
          : STUDENTS[0].id,
      defaultMonthlyFee: savedDefaultFee,
      studentBilling: mergedBilling,
      payments,
      managerUpiId:
        typeof parsed.managerUpiId === 'string'
          ? parsed.managerUpiId
          : DEFAULT_MANAGER_UPI,
      weeklyMenu: mergedMenu,
      mealCutoffs:
        parsed.mealCutoffs && typeof parsed.mealCutoffs === 'object'
          ? {
              breakfastPrevNight:
                typeof parsed.mealCutoffs.breakfastPrevNight === 'string' &&
                /^([01]\d|2[0-3]):([0-5]\d)$/.test(parsed.mealCutoffs.breakfastPrevNight)
                  ? parsed.mealCutoffs.breakfastPrevNight
                  : DEFAULT_MEAL_CUTOFFS.breakfastPrevNight,
              lunchSameDay:
                typeof parsed.mealCutoffs.lunchSameDay === 'string' &&
                /^([01]\d|2[0-3]):([0-5]\d)$/.test(parsed.mealCutoffs.lunchSameDay)
                  ? parsed.mealCutoffs.lunchSameDay
                  : DEFAULT_MEAL_CUTOFFS.lunchSameDay,
              dinnerSameDay:
                typeof parsed.mealCutoffs.dinnerSameDay === 'string' &&
                /^([01]\d|2[0-3]):([0-5]\d)$/.test(parsed.mealCutoffs.dinnerSameDay)
                  ? parsed.mealCutoffs.dinnerSameDay
                  : DEFAULT_MEAL_CUTOFFS.dinnerSameDay,
            }
          : { ...DEFAULT_MEAL_CUTOFFS },
      feedback:
        parsed.feedback && typeof parsed.feedback === 'object'
          ? (parsed.feedback as Record<string, DailyFeedback>)
          : createDemoFeedback(),
    };
  } catch {
    return createDemoData();
  }
}

function countMealReplies(dayReplies: Record<string, ReplyChoice>) {
  let yes = 0;
  let no = 0;
  for (const student of STUDENTS) {
    const choice = dayReplies[student.id];
    if (choice === 'yes') yes += 1;
    else if (choice === 'no') no += 1;
  }
  const noReply = TOTAL_STUDENTS - yes - no;
  return { yes, no, noReply };
}

function formatOneDecimal(num: number): string {
  return Number.isInteger(num) ? String(num) : num.toFixed(1);
}

function getMealLabel(meal: MealType, t: TranslationPack): string {
  if (meal === 'breakfast') return t.mealBreakfastShort;
  return meal === 'lunch' ? t.mealLunchShort : t.mealDinnerShort;
}

function getMealFull(meal: MealType, t: TranslationPack): string {
  if (meal === 'breakfast') return t.mealBreakfastFull;
  return meal === 'lunch' ? t.mealLunchFull : t.mealDinnerFull;
}

// ============================================================================
// 3. Shared UI Pieces
// ============================================================================

function LanguageToggle({
  language,
  onChange,
  t,
}: {
  language: Language;
  onChange: (next: Language) => void;
  t: TranslationPack;
}) {
  return (
    <div
      role="group"
      aria-label={t.langSwitcherAria}
      className="inline-flex items-center p-1 rounded-xl bg-mess-sage border border-mess-border shrink-0"
    >
      <button
        type="button"
        aria-pressed={language === 'hinglish'}
        onClick={() => onChange('hinglish')}
        className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          language === 'hinglish'
            ? 'bg-mess-green text-white shadow-xs'
            : 'text-mess-muted hover:text-mess-ink'
        }`}
      >
        {t.langHinglish}
      </button>
      <button
        type="button"
        aria-pressed={language === 'english'}
        onClick={() => onChange('english')}
        className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          language === 'english'
            ? 'bg-mess-green text-white shadow-xs'
            : 'text-mess-muted hover:text-mess-ink'
        }`}
      >
        {t.langEnglish}
      </button>
    </div>
  );
}

function MealToggle({
  meal,
  onChange,
  statuses,
  t,
}: {
  meal: MealType;
  onChange: (next: MealType) => void;
  statuses?: Record<MealType, MealVotingStatus>;
  t: TranslationPack;
}) {
  const options: Array<{
    id: MealType;
    label: string;
    sub: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'breakfast', label: t.mealBreakfastShort, sub: t.mealBreakfastSub, icon: Coffee },
    { id: 'lunch', label: t.mealLunchShort, sub: t.mealLunchSub, icon: Sun },
    { id: 'dinner', label: t.mealDinnerShort, sub: t.mealDinnerSub, icon: Moon },
  ];

  return (
    <div
      role="tablist"
      aria-label={t.mealToggleAria}
      className="grid grid-cols-3 gap-1.5 rounded-2xl bg-mess-sage p-1.5 border border-mess-border"
    >
      {options.map(({ id, label, sub, icon: Icon }) => {
        const isSelected = meal === id;
        const st = statuses?.[id];
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => onChange(id)}
            className={`flex flex-col items-center justify-center gap-0.5 min-h-[60px] px-2 sm:px-3 py-2 rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              isSelected
                ? 'bg-mess-surface text-mess-green shadow-sm border border-mess-border'
                : 'text-mess-muted hover:text-mess-ink'
            }`}
          >
            <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold leading-tight">
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </span>
            {st ? (
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-bold leading-tight ${
                  st.isOpen
                    ? 'text-mess-green'
                    : 'text-mess-red'
                }`}
              >
                {!st.isOpen && <Lock className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />}
                <span>{st.isOpen ? t.votingOpenBadge : t.votingClosedBadge}</span>
              </span>
            ) : (
              <span className={`text-[11px] font-medium leading-tight ${isSelected ? 'text-mess-green/80' : 'text-mess-muted/85'}`}>
                {sub}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// ============================================================================
// 4. Main App Component
// ============================================================================

export default function App() {
  const todayDate = useMemo(() => getDateDaysAgo(0), []);
  const todayKey = useMemo(() => toDateKey(todayDate), [todayDate]);

  const [data, setData] = useState<AppData>(() => loadAppData());
  const [now, setNow] = useState<Date>(() => new Date());
  const todayMenu = data.weeklyMenu[todayDate.getDay()] ?? DEFAULT_WEEKLY_MENU[todayDate.getDay()];
  const [language, setLanguage] = useState<Language>(() => loadLanguage());
  const [page, setPage] = useState<PageId>('student');
  const [meal, setMeal] = useState<MealType>(() =>
    getDefaultMealByTime(new Date(), data.mealCutoffs)
  );
  const [isManagerUnlocked, setIsManagerUnlocked] = useState(false);

  const mealStatuses = useMemo(
    () => getAllMealStatuses(now, data.mealCutoffs),
    [now, data.mealCutoffs]
  );

  // Keep local-time voting countdowns and cutoffs live without refreshing
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const t = TRANSLATIONS[language];

  // Sync to localStorage whenever data changes
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors silently in demo environment
    }
  }, [data]);

  // Persist selected language across refreshes
  useEffect(() => {
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // Ignore storage errors silently
    }
  }, [language]);

  // Reflect manager menu/data updates immediately in other open browser tabs
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setData(loadAppData());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const todayReplies = data.replies[todayKey] ?? createEmptyDailyReplies();
  const todayLogs = data.logs[todayKey] ?? {};
  const todayFeedback = data.feedback[todayKey] ?? createEmptyDailyFeedback();

  const handleSetReply = (studentId: string, selectedMeal: MealType, choice: ReplyChoice) => {
    setData((prev) => {
      const existingDay = prev.replies[todayKey] ?? createEmptyDailyReplies();
      return {
        ...prev,
        selectedStudentId: studentId,
        replies: {
          ...prev.replies,
          [todayKey]: {
            ...existingDay,
            [selectedMeal]: {
              ...existingDay[selectedMeal],
              [studentId]: choice,
            },
          },
        },
      };
    });
  };

  const handleSelectStudent = (studentId: string) => {
    setData((prev) => ({
      ...prev,
      selectedStudentId: studentId,
    }));
  };

  const handleSaveMealLog = (selectedMeal: MealType, cooked: number, leftover: number) => {
    setData((prev) => {
      const existingDay = prev.logs[todayKey] ?? {};
      return {
        ...prev,
        logs: {
          ...prev.logs,
          [todayKey]: {
            ...existingDay,
            [selectedMeal]: { cooked, leftover },
          },
        },
      };
    });
  };

  const handleAddPayment = (studentId: string, amount: number, date: string) => {
    const newEntry: PaymentEntry = {
      id: `pay-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      amount,
      date,
    };
    setData((prev) => ({
      ...prev,
      payments: {
        ...prev.payments,
        [studentId]: [...(prev.payments[studentId] ?? []), newEntry],
      },
    }));
  };

  const handleDeletePayment = (studentId: string, paymentId: string) => {
    setData((prev) => ({
      ...prev,
      payments: {
        ...prev.payments,
        [studentId]: (prev.payments[studentId] ?? []).filter((entry) => entry.id !== paymentId),
      },
    }));
  };

  const handleUpdateBilling = (
    studentId: string,
    monthlyFee: number | undefined,
    phone: string
  ) => {
    setData((prev) => ({
      ...prev,
      studentBilling: {
        ...prev.studentBilling,
        [studentId]: {
          ...(typeof monthlyFee === 'number' ? { monthlyFee } : {}),
          phone,
        },
      },
    }));
  };

  const handleUpdateDefaultMonthlyFee = (
    nextFee: number,
    clearCustomOverrides = false
  ) => {
    const safeFee = Math.max(0, Math.round(nextFee));
    setData((prev) => {
      if (!clearCustomOverrides) {
        return { ...prev, defaultMonthlyFee: safeFee };
      }
      const clearedBilling: Record<string, StudentBilling> = {};
      for (const student of STUDENTS) {
        clearedBilling[student.id] = {
          phone: prev.studentBilling[student.id]?.phone ?? '',
        };
      }
      return {
        ...prev,
        defaultMonthlyFee: safeFee,
        studentBilling: clearedBilling,
      };
    });
  };

  const handleUpdateUpiId = (upiId: string) => {
    setData((prev) => ({
      ...prev,
      managerUpiId: upiId,
    }));
  };

  const handleSaveWeeklyMenu = (nextMenu: Record<number, DayMenu>) => {
    setData((prev) => ({
      ...prev,
      weeklyMenu: nextMenu,
    }));
  };

  const handleSaveMealCutoffs = (nextCutoffs: MealCutoffConfig) => {
    setData((prev) => ({
      ...prev,
      mealCutoffs: nextCutoffs,
    }));
    setNow(new Date());
  };

  const handleSaveFeedback = (
    studentId: string,
    selectedMeal: MealType,
    entry: MealFeedbackEntry
  ) => {
    setData((prev) => {
      const existingDay = prev.feedback[todayKey] ?? createEmptyDailyFeedback();
      return {
        ...prev,
        feedback: {
          ...prev.feedback,
          [todayKey]: {
            ...existingDay,
            [selectedMeal]: {
              ...existingDay[selectedMeal],
              [studentId]: entry,
            },
          },
        },
      };
    });
  };

  const handleResetDemo = () => {
    const fresh = createDemoData();
    setData(fresh);
  };

  const navItems: Array<{ id: PageId; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'student', label: t.navStudent, shortLabel: t.navStudent, icon: UserCheck },
    { id: 'manager', label: t.navManager, shortLabel: t.navManager, icon: ShieldCheck },
    { id: 'report', label: t.navReport, shortLabel: t.navReportShort, icon: BarChart3 },
  ];

  const handleTopAction = () => {
    if (isManagerUnlocked) {
      setIsManagerUnlocked(false);
    } else {
      setPage('manager');
    }
  };

  return (
    <div className="min-h-dvh bg-mess-bg text-mess-ink flex flex-col">
      {/* Desktop Top Navigation Bar (3-zone contract) */}
      <header className="sticky top-0 z-30 bg-mess-surface/95 backdrop-blur-md border-b border-mess-border">
        <div className="max-w-5xl mx-auto px-4 md:px-6 h-14 md:h-16 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => setPage('student')}
            className="text-base md:text-lg font-bold tracking-tight text-mess-green whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.brandName}
          </button>

          {/* Zone 2: Desktop single-line nav links */}
          <nav
            aria-label={t.primaryNavAria}
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {navItems.map((item) => {
              const active = page === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPage(item.id)}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-mess-green text-mess-ink font-semibold'
                      : 'border-transparent text-mess-muted hover:text-mess-ink'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleTopAction}
              className={`min-h-[40px] px-3.5 md:px-4 rounded-xl text-xs md:text-sm font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isManagerUnlocked
                  ? 'bg-mess-sage text-mess-ink hover:bg-mess-border'
                  : 'bg-mess-green text-white hover:bg-mess-green-hover'
              }`}
            >
              {isManagerUnlocked ? (
                <>
                  <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.topActionLock}</span>
                </>
              ) : (
                <>
                  <LockOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.topActionPin}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 pt-4 md:pt-6 pb-24 md:pb-12">
        {/* Small Language Switch at the top of every page */}
        <div className="flex justify-end mb-4">
          <LanguageToggle language={language} onChange={setLanguage} t={t} />
        </div>

        {page === 'student' && (
          <StudentPage
            todayDate={todayDate}
            todayMenu={todayMenu}
            weeklyMenu={data.weeklyMenu}
            meal={meal}
            onMealChange={setMeal}
            selectedStudentId={data.selectedStudentId}
            onSelectStudent={handleSelectStudent}
            mealReplies={todayReplies[meal] ?? {}}
            onSetReply={(studentId, choice) => handleSetReply(studentId, meal, choice)}
            onGoToReport={() => setPage('report')}
            defaultMonthlyFee={data.defaultMonthlyFee}
            studentBilling={data.studentBilling}
            payments={data.payments}
            managerUpiId={data.managerUpiId}
            mealStatuses={mealStatuses}
            now={now}
            todayFeedback={todayFeedback}
            onSaveFeedback={(studentId, entry) => handleSaveFeedback(studentId, meal, entry)}
            t={t}
          />
        )}

        {page === 'manager' &&
          (isManagerUnlocked ? (
            <ManagerDashboard
              todayDate={todayDate}
              todayKey={todayKey}
              meal={meal}
              onMealChange={setMeal}
              todayReplies={todayReplies}
              todayLogs={todayLogs}
              mealReplies={todayReplies[meal] ?? {}}
              savedLog={todayLogs[meal]}
              onSaveLog={(cooked, leftover) => handleSaveMealLog(meal, cooked, leftover)}
              onLock={() => setIsManagerUnlocked(false)}
              onGoToReport={() => setPage('report')}
              defaultMonthlyFee={data.defaultMonthlyFee}
              studentBilling={data.studentBilling}
              payments={data.payments}
              managerUpiId={data.managerUpiId}
              weeklyMenu={data.weeklyMenu}
              mealCutoffs={data.mealCutoffs}
              mealStatuses={mealStatuses}
              feedback={data.feedback}
              onAddPayment={handleAddPayment}
              onDeletePayment={handleDeletePayment}
              onUpdateBilling={handleUpdateBilling}
              onUpdateDefaultMonthlyFee={handleUpdateDefaultMonthlyFee}
              onUpdateUpiId={handleUpdateUpiId}
              onSaveWeeklyMenu={handleSaveWeeklyMenu}
              onSaveMealCutoffs={handleSaveMealCutoffs}
              t={t}
            />
          ) : (
            <ManagerPinGate onUnlock={() => setIsManagerUnlocked(true)} t={t} />
          ))}

        {page === 'report' && (
          <WasteReportPage
            logs={data.logs}
            onResetDemo={handleResetDemo}
            onGoToManager={() => setPage('manager')}
            t={t}
          />
        )}
      </main>

      {/* Desktop Quiet Footer */}
      <footer className="hidden md:block border-t border-mess-border bg-mess-surface/60">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between text-xs text-mess-muted">
          <span>{t.footerLeft}</span>
          <span>{t.footerRight}</span>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        aria-label={t.mobileNavAria}
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-mess-surface/95 backdrop-blur-md border-t border-mess-border pb-safe"
      >
        <div className="grid grid-cols-3 h-[60px] items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = page === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setPage(item.id)}
                className={`flex flex-col items-center justify-center min-h-[48px] gap-0.5 transition-colors cursor-pointer ${
                  active ? 'text-mess-green' : 'text-mess-muted'
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span className={`text-[11px] leading-tight whitespace-nowrap ${active ? 'font-bold' : 'font-medium'}`}>
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

// ============================================================================
// 5. Page 1 — Student Attendance Page
// ============================================================================

function StudentPage({
  todayDate,
  todayMenu,
  weeklyMenu,
  meal,
  onMealChange,
  selectedStudentId,
  onSelectStudent,
  mealReplies,
  onSetReply,
  onGoToReport,
  defaultMonthlyFee,
  studentBilling,
  payments,
  managerUpiId,
  mealStatuses,
  now,
  todayFeedback,
  onSaveFeedback,
  t,
}: {
  todayDate: Date;
  todayMenu: DayMenu;
  weeklyMenu: Record<number, DayMenu>;
  meal: MealType;
  onMealChange: (meal: MealType) => void;
  selectedStudentId: string;
  onSelectStudent: (id: string) => void;
  mealReplies: Record<string, ReplyChoice>;
  onSetReply: (studentId: string, choice: ReplyChoice) => void;
  onGoToReport: () => void;
  defaultMonthlyFee: number;
  studentBilling: Record<string, StudentBilling>;
  payments: Record<string, PaymentEntry[]>;
  managerUpiId: string;
  mealStatuses: Record<MealType, MealVotingStatus>;
  now: Date;
  todayFeedback: DailyFeedback;
  onSaveFeedback: (studentId: string, entry: MealFeedbackEntry) => void;
  t: TranslationPack;
}) {
  const [studentTab, setStudentTab] = useState<StudentTab>('today');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [lastSaved, setLastSaved] = useState<{
    name: string;
    meal: MealType;
    choice: ReplyChoice;
  } | null>(null);

  const todayDayIndex = todayDate.getDay();
  const selectedIndex = STUDENTS.findIndex((s) => s.id === selectedStudentId);
  const selectedStudent = STUDENTS[selectedIndex >= 0 ? selectedIndex : 0];
  const currentReply = mealReplies[selectedStudent.id];
  const votingStatus = mealStatuses[meal];
  const isVotingClosed = !votingStatus.isOpen;
  const counts = useMemo(() => countMealReplies(mealReplies), [mealReplies]);
  const repliedTotal = counts.yes + counts.no;
  const currentMonthName = useMemo(
    () => todayDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
    [todayDate]
  );
  const paymentSummary = useMemo(
    () =>
      getStudentPaymentSummary(
        selectedStudent.id,
        studentBilling,
        payments,
        defaultMonthlyFee
      ),
    [selectedStudent.id, studentBilling, payments, defaultMonthlyFee]
  );

  const handleCopyUpi = () => {
    if (!managerUpiId.trim()) return;
    navigator.clipboard?.writeText(managerUpiId.trim()).catch(() => {});
    setCopiedUpi(true);
    window.setTimeout(() => setCopiedUpi(false), 1800);
  };

  useEffect(() => {
    setLastSaved(null);
  }, [selectedStudentId, meal]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return STUDENTS;
    return STUDENTS.filter(
      (s) => s.name.toLowerCase().includes(q) || s.room.includes(q)
    );
  }, [searchQuery]);

  const handleReplyClick = (choice: ReplyChoice) => {
    if (isVotingClosed) return;
    onSetReply(selectedStudent.id, choice);
    setLastSaved({ name: selectedStudent.name, meal, choice });
  };

  const handleStepStudent = (direction: -1 | 1) => {
    const nextIndex = (selectedIndex + direction + STUDENTS.length) % STUDENTS.length;
    onSelectStudent(STUDENTS[nextIndex].id);
  };

  return (
    <div className="space-y-5">
      {/* Page Heading + Student Sub-Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-mess-muted">
            {formatWeekday(todayDate)}, {formatShortDate(todayDate, true)} · {t.studentKickerSuffix}
          </p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-mess-ink text-balance">
            {studentTab === 'today' ? t.studentHeading : t.weeklyMenuTitle}
          </h1>
          <p className="text-sm text-mess-muted">
            {studentTab === 'today' ? t.studentSubtitle : t.weeklyMenuSubtitle}
          </p>
        </div>

        {/* Student Sub-Navigation Tabs */}
        <div
          role="tablist"
          aria-label={t.studentKickerSuffix}
          className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-mess-sage border border-mess-border self-start sm:self-auto shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={studentTab === 'today'}
            onClick={() => setStudentTab('today')}
            className={`min-h-[40px] px-3.5 rounded-lg text-xs md:text-sm font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
              studentTab === 'today'
                ? 'bg-mess-surface text-mess-green shadow-xs border border-mess-border'
                : 'text-mess-muted hover:text-mess-ink'
            }`}
          >
            <UtensilsCrossed className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t.studentTabToday}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={studentTab === 'weekly'}
            onClick={() => setStudentTab('weekly')}
            className={`min-h-[40px] px-3.5 rounded-lg text-xs md:text-sm font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
              studentTab === 'weekly'
                ? 'bg-mess-surface text-mess-green shadow-xs border border-mess-border'
                : 'text-mess-muted hover:text-mess-ink'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t.studentTabWeekly}</span>
          </button>
        </div>
      </div>

      {studentTab === 'weekly' ? (
        /* Simple Monday to Sunday Weekly Menu Table */
        <section className="bg-mess-surface border border-mess-border rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-mess-bg border-b border-mess-border text-xs font-semibold text-mess-muted">
                <tr>
                  <th className="py-3.5 px-4 md:px-5 whitespace-nowrap">{t.colMenuDay}</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">{t.breakfastLabel}</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">{t.lunchLabel}</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">{t.dinnerLabel}</th>
                  <th className="py-3.5 px-4 md:px-5 whitespace-nowrap">{t.colSpecial}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mess-border">
                {WEEK_DAYS_MON_TO_SUN.map(({ dayIndex, name }) => {
                  const rowMenu = weeklyMenu[dayIndex] ?? DEFAULT_WEEKLY_MENU[dayIndex];
                  const isToday = dayIndex === todayDayIndex;
                  const starredMeals: string[] = [];
                  if (rowMenu.breakfastSpecial) starredMeals.push(t.breakfastLabel);
                  if (rowMenu.lunchSpecial) starredMeals.push(t.lunchLabel);
                  if (rowMenu.dinnerSpecial) starredMeals.push(t.dinnerLabel);
                  const specialSummary = rowMenu.special.trim() || starredMeals.join(', ');
                  return (
                    <tr
                      key={dayIndex}
                      className={isToday ? 'bg-mess-green-soft/65' : 'hover:bg-mess-bg/70'}
                    >
                      <td className="py-3.5 px-4 md:px-5 whitespace-nowrap align-top">
                        <div className="flex items-center gap-2">
                          <span className={`font-bold ${isToday ? 'text-mess-green' : 'text-mess-ink'}`}>
                            {name}
                          </span>
                          {isToday && (
                            <span className="px-2 py-0.5 rounded-md bg-mess-green text-white text-[10px] font-bold">
                              {t.todayWord}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-mess-ink min-w-[160px] align-top">
                        <div className="space-y-1">
                          <div>{rowMenu.breakfast || t.menuEmptyDash}</div>
                          {rowMenu.breakfastSpecial && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-mess-amber-soft text-mess-amber text-[11px] font-bold">
                              <Star className="w-3 h-3 fill-current shrink-0" aria-hidden="true" />
                              <span>{t.specialBadgePrefix}</span>
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-mess-ink min-w-[170px] align-top">
                        <div className="space-y-1">
                          <div>{rowMenu.lunch || t.menuEmptyDash}</div>
                          {rowMenu.lunchSpecial && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-mess-amber-soft text-mess-amber text-[11px] font-bold">
                              <Star className="w-3 h-3 fill-current shrink-0" aria-hidden="true" />
                              <span>{t.specialBadgePrefix}</span>
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-mess-ink min-w-[170px] align-top">
                        <div className="space-y-1">
                          <div>{rowMenu.dinner || t.menuEmptyDash}</div>
                          {rowMenu.dinnerSpecial && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-mess-amber-soft text-mess-amber text-[11px] font-bold">
                              <Star className="w-3 h-3 fill-current shrink-0" aria-hidden="true" />
                              <span>{t.specialBadgePrefix}</span>
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 md:px-5 min-w-[150px] align-top">
                        {specialSummary ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-mess-amber-soft text-mess-amber text-xs font-bold">
                            <Star className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
                            <span>{specialSummary}</span>
                          </span>
                        ) : (
                          <span className="text-mess-muted">{t.menuEmptyDash}</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <>
          {/* TOP CARD: Aaj ka Menu / Today's Menu (read-only for students) */}
          <section className="bg-mess-surface border border-mess-border rounded-2xl p-4 md:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <UtensilsCrossed className="w-4 h-4 text-mess-green shrink-0" aria-hidden="true" />
                <h2 className="text-base md:text-lg font-bold text-mess-ink">
                  {t.todayMenuTitle}
                </h2>
              </div>
              {(() => {
                const starredMeals: string[] = [];
                if (todayMenu.breakfastSpecial) starredMeals.push(t.breakfastLabel);
                if (todayMenu.lunchSpecial) starredMeals.push(t.lunchLabel);
                if (todayMenu.dinnerSpecial) starredMeals.push(t.dinnerLabel);
                const badgeText = todayMenu.special.trim() || starredMeals.join(', ');
                if (!badgeText) return null;
                return (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-mess-amber-soft border border-mess-amber/25 text-mess-amber text-xs font-bold">
                    <Star className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
                    <span>
                      {t.specialBadgePrefix}: {badgeText}
                    </span>
                  </span>
                );
              })()}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Breakfast */}
              <div
                className={`rounded-xl border p-3.5 space-y-1.5 transition-colors ${
                  meal === 'breakfast'
                    ? 'bg-mess-green-soft border-mess-green/40'
                    : todayMenu.breakfastSpecial
                    ? 'bg-mess-amber-soft/50 border-mess-amber/35'
                    : 'bg-mess-bg border-mess-border'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className={`flex items-center gap-1.5 text-xs font-semibold ${meal === 'breakfast' ? 'text-mess-green' : 'text-mess-muted'}`}>
                    <Coffee className={`w-3.5 h-3.5 shrink-0 ${meal === 'breakfast' ? 'text-mess-green' : 'text-mess-amber'}`} aria-hidden="true" />
                    <span>{t.breakfastLabel}</span>
                  </div>
                  {todayMenu.breakfastSpecial && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-mess-amber-soft text-mess-amber text-[11px] font-bold whitespace-nowrap">
                      <Star className="w-3 h-3 fill-current shrink-0" aria-hidden="true" />
                      <span>{t.specialBadgePrefix}</span>
                    </span>
                  )}
                </div>
                <p className="text-sm font-semibold text-mess-ink leading-snug">
                  {todayMenu.breakfast || t.menuEmptyDash}
                </p>
              </div>

              {/* Lunch */}
              <div
                className={`rounded-xl border p-3.5 space-y-1.5 transition-colors ${
                  meal === 'lunch'
                    ? 'bg-mess-green-soft border-mess-green/40'
                    : todayMenu.lunchSpecial
                    ? 'bg-mess-amber-soft/50 border-mess-amber/35'
                    : 'bg-mess-bg border-mess-border'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className={`flex items-center gap-1.5 text-xs font-semibold ${meal === 'lunch' ? 'text-mess-green' : 'text-mess-muted'}`}>
                    <Sun className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{t.lunchLabel}</span>
                  </div>
                  {todayMenu.lunchSpecial && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-mess-amber-soft text-mess-amber text-[11px] font-bold whitespace-nowrap">
                      <Star className="w-3 h-3 fill-current shrink-0" aria-hidden="true" />
                      <span>{t.specialBadgePrefix}</span>
                    </span>
                  )}
                </div>
                <p className="text-sm font-semibold text-mess-ink leading-snug">
                  {todayMenu.lunch || t.menuEmptyDash}
                </p>
              </div>

              {/* Dinner */}
              <div
                className={`rounded-xl border p-3.5 space-y-1.5 transition-colors ${
                  meal === 'dinner'
                    ? 'bg-mess-green-soft border-mess-green/40'
                    : todayMenu.dinnerSpecial
                    ? 'bg-mess-amber-soft/50 border-mess-amber/35'
                    : 'bg-mess-bg border-mess-border'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className={`flex items-center gap-1.5 text-xs font-semibold ${meal === 'dinner' ? 'text-mess-green' : 'text-mess-muted'}`}>
                    <Moon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{t.dinnerLabel}</span>
                  </div>
                  {todayMenu.dinnerSpecial && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-mess-amber-soft text-mess-amber text-[11px] font-bold whitespace-nowrap">
                      <Star className="w-3 h-3 fill-current shrink-0" aria-hidden="true" />
                      <span>{t.specialBadgePrefix}</span>
                    </span>
                  )}
                </div>
                <p className="text-sm font-semibold text-mess-ink leading-snug">
                  {todayMenu.dinner || t.menuEmptyDash}
                </p>
              </div>
            </div>
          </section>

          {/* Main 2-Column Responsive Layout — Haan/Nahi Buttons right below Today's Menu */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
            {/* Left: Action Card */}
            <section className="lg:col-span-7 bg-mess-surface border border-mess-border rounded-2xl p-5 md:p-6 space-y-6">
              {/* Step 1: Pick Meal */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <label className="text-sm font-semibold text-mess-ink">
                    {t.studentStep1}
                  </label>
                </div>
                <MealToggle meal={meal} onChange={onMealChange} statuses={mealStatuses} t={t} />
              </div>

          {/* Step 2: Pick Student Name */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label htmlFor="student-picker-btn" className="text-sm font-semibold text-mess-ink">
                {t.studentStep2}
              </label>
              <span className="text-xs text-mess-muted tabular-nums">
                {t.studentCountFraction(selectedIndex + 1, TOTAL_STUDENTS)}
              </span>
            </div>

            <div className="flex items-stretch gap-2">
              <button
                type="button"
                aria-label={t.studentPrevAria}
                onClick={() => handleStepStudent(-1)}
                className="min-w-[48px] min-h-[56px] rounded-xl border border-mess-border bg-mess-bg hover:bg-mess-sage flex items-center justify-center text-mess-ink transition-colors shrink-0 cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>

              <button
                id="student-picker-btn"
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setPickerOpen(true);
                }}
                className="flex-1 min-h-[56px] px-4 rounded-xl border border-mess-border bg-mess-bg hover:bg-mess-sage transition-colors flex items-center justify-between gap-3 text-left cursor-pointer min-w-0"
              >
                <div className="min-w-0">
                  <div className="text-base font-semibold text-mess-ink truncate">
                    {selectedStudent.name}
                  </div>
                  <div className="text-xs text-mess-muted tabular-nums">
                    {t.studentPickerSub(selectedStudent.room)}
                  </div>
                </div>
                <ChevronDown className="w-5 h-5 text-mess-muted shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                aria-label={t.studentNextAria}
                onClick={() => handleStepStudent(1)}
                className="min-w-[48px] min-h-[56px] rounded-xl border border-mess-border bg-mess-bg hover:bg-mess-sage flex items-center justify-center text-mess-ink transition-colors shrink-0 cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Step 3: Two Big Reply Buttons */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-mess-ink">
                {t.studentStep3(getMealFull(meal, t))}
              </span>
              <span className="text-xs text-mess-muted">
                {currentReply
                  ? currentReply === 'yes'
                    ? t.studentSavedYesShort
                    : t.studentSavedNoShort
                  : t.studentPendingShort}
              </span>
            </div>

            {/* Voting Deadline / Closed Banner */}
            {votingStatus.isOpen ? (
              <div className="inline-flex items-center gap-2 rounded-xl bg-mess-green-soft/80 border border-mess-green/25 px-3.5 py-2 text-xs sm:text-sm font-semibold text-mess-green">
                <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {t.votingClosesText(
                    votingStatus.cutoffTimeLabel,
                    votingStatus.countdownText,
                    votingStatus.isPrevNight
                  )}
                </span>
              </div>
            ) : (
              <div
                role="alert"
                className="rounded-xl bg-mess-red-soft border border-mess-red/30 px-4 py-3 text-sm text-mess-red flex items-start gap-2.5"
              >
                <Lock className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-0.5">
                  <p className="font-bold">{t.votingClosedBannerTitle}</p>
                  <p className="text-xs text-mess-red/90">
                    {t.votingClosedBannerSub(
                      getMealLabel(meal, t),
                      votingStatus.cutoffTimeLabel,
                      votingStatus.isPrevNight
                    )}
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <button
                type="button"
                disabled={isVotingClosed}
                aria-disabled={isVotingClosed}
                onClick={() => handleReplyClick('yes')}
                aria-pressed={currentReply === 'yes'}
                className={`min-h-[84px] px-5 py-4 rounded-2xl border-2 flex items-center justify-center gap-3 text-lg font-bold transition-all ${
                  isVotingClosed
                    ? currentReply === 'yes'
                      ? 'bg-mess-green/70 border-mess-green/70 text-white cursor-not-allowed'
                      : 'bg-mess-bg border-mess-border text-mess-muted/60 cursor-not-allowed'
                    : currentReply === 'yes'
                    ? 'bg-mess-green border-mess-green text-white shadow-sm active:scale-[0.98] cursor-pointer'
                    : 'bg-mess-green-soft border-mess-green/25 text-mess-green hover:border-mess-green active:scale-[0.98] cursor-pointer'
                }`}
              >
                <span className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                  currentReply === 'yes'
                    ? 'bg-white/20 text-white'
                    : isVotingClosed
                    ? 'bg-mess-sage text-mess-muted/60'
                    : 'bg-white text-mess-green'
                }`}>
                  <Check className="w-5 h-5 stroke-[2.5]" aria-hidden="true" />
                </span>
                <span className="whitespace-nowrap">{t.btnYes}</span>
              </button>

              <button
                type="button"
                disabled={isVotingClosed}
                aria-disabled={isVotingClosed}
                onClick={() => handleReplyClick('no')}
                aria-pressed={currentReply === 'no'}
                className={`min-h-[84px] px-5 py-4 rounded-2xl border-2 flex items-center justify-center gap-3 text-lg font-bold transition-all ${
                  isVotingClosed
                    ? currentReply === 'no'
                      ? 'bg-mess-red/70 border-mess-red/70 text-white cursor-not-allowed'
                      : 'bg-mess-bg border-mess-border text-mess-muted/60 cursor-not-allowed'
                    : currentReply === 'no'
                    ? 'bg-mess-red border-mess-red text-white shadow-sm active:scale-[0.98] cursor-pointer'
                    : 'bg-mess-red-soft border-mess-red/25 text-mess-red hover:border-mess-red active:scale-[0.98] cursor-pointer'
                }`}
              >
                <span className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                  currentReply === 'no'
                    ? 'bg-white/20 text-white'
                    : isVotingClosed
                    ? 'bg-mess-sage text-mess-muted/60'
                    : 'bg-white text-mess-red'
                }`}>
                  <X className="w-5 h-5 stroke-[2.5]" aria-hidden="true" />
                </span>
                <span className="whitespace-nowrap">{t.btnNo}</span>
              </button>
            </div>

            {/* Live Confirmation / Status Message */}
            <div
              aria-live="polite"
              className={`rounded-xl px-4 py-3 text-sm border ${
                lastSaved && !isVotingClosed
                  ? currentReply === 'yes'
                    ? 'bg-mess-green-soft border-mess-green/25 text-mess-green'
                    : 'bg-mess-red-soft border-mess-red/25 text-mess-red'
                  : 'bg-mess-bg border-mess-border text-mess-muted'
              }`}
            >
              {lastSaved && !isVotingClosed ? (
                <p className="font-medium">
                  {t.studentJustSaved(
                    lastSaved.name,
                    getMealLabel(lastSaved.meal, t),
                    lastSaved.choice === 'yes' ? t.btnYes : t.btnNo
                  )}
                </p>
              ) : currentReply ? (
                <p>
                  <strong className="text-mess-ink">{t.studentSavedPrefix(selectedStudent.name)}</strong>{' '}
                  <strong className={currentReply === 'yes' ? 'text-mess-green' : 'text-mess-red'}>
                    {currentReply === 'yes' ? t.btnYes : t.btnNo}
                  </strong>
                  {isVotingClosed ? t.votingClosedLockedHint : t.studentSavedHint}
                </p>
              ) : isVotingClosed ? (
                <p>{t.votingClosedNoReplyHint(getMealLabel(meal, t))}</p>
              ) : (
                <p>{t.studentNoReplyYet(selectedStudent.name, getMealLabel(meal, t))}</p>
              )}
            </div>
          </div>
        </section>

        {/* Right: Today's Live Tally Card */}
        <aside className="lg:col-span-5 bg-mess-surface border border-mess-border rounded-2xl p-5 md:p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-mess-ink">
              {t.tallyHeading(getMealLabel(meal, t))}
            </h2>
            <p className="text-xs text-mess-muted tabular-nums">
              {t.tallyProgress(repliedTotal, TOTAL_STUDENTS)}
            </p>
          </div>

          {/* Segmented progress bar */}
          <div className="h-3 rounded-full bg-mess-sage overflow-hidden flex" aria-hidden="true">
            <div
              className="bg-mess-green h-full transition-all duration-300"
              style={{ width: `${(counts.yes / TOTAL_STUDENTS) * 100}%` }}
            />
            <div
              className="bg-mess-red/80 h-full transition-all duration-300"
              style={{ width: `${(counts.no / TOTAL_STUDENTS) * 100}%` }}
            />
          </div>

          {/* Clean unboxed hairline tally list */}
          <div className="divide-y divide-mess-border border-t border-b border-mess-border">
            <div className="py-3 flex items-center justify-between text-sm">
              <span className="text-mess-ink font-medium">{t.btnYes}</span>
              <span className="font-mono font-bold text-lg text-mess-green tabular-nums">
                {counts.yes}
              </span>
            </div>
            <div className="py-3 flex items-center justify-between text-sm">
              <span className="text-mess-ink font-medium">{t.btnNo}</span>
              <span className="font-mono font-bold text-lg text-mess-red tabular-nums">
                {counts.no}
              </span>
            </div>
            <div className="py-3 flex items-center justify-between text-sm">
              <span className="text-mess-muted font-medium">{t.tallyPendingLabel}</span>
              <span className="font-mono font-bold text-lg text-mess-amber tabular-nums">
                {counts.noReply}
              </span>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <p className="text-xs leading-relaxed text-mess-muted">
              {t.tallyNote}
            </p>
            <button
              type="button"
              onClick={onGoToReport}
              className="w-full min-h-[44px] rounded-xl border border-mess-border bg-mess-bg hover:bg-mess-sage text-sm font-semibold text-mess-ink flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <BarChart3 className="w-4 h-4 text-mess-green" aria-hidden="true" />
              <span>{t.viewReportBtn}</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Food Feedback Card: "Khana kaisa tha?" (opens after each meal's time has passed) */}
      <StudentFeedbackCard
        meal={meal}
        now={now}
        studentId={selectedStudent.id}
        savedEntry={todayFeedback[meal]?.[selectedStudent.id]}
        onSaveFeedback={(entry) => onSaveFeedback(selectedStudent.id, entry)}
        t={t}
      />

      {/* Student Monthly Fee & UPI Payment Card */}
      <section className="bg-mess-surface border border-mess-border rounded-2xl p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-base font-bold text-mess-ink">{t.studentFeeTitle}</h2>
            <span
              className={`px-2.5 py-0.5 rounded-md text-xs font-bold whitespace-nowrap ${
                paymentSummary.status === 'paid'
                  ? 'bg-mess-green-soft text-mess-green'
                  : paymentSummary.status === 'partial'
                  ? 'bg-mess-amber-soft text-mess-amber'
                  : 'bg-mess-red-soft text-mess-red'
              }`}
            >
              {paymentSummary.status === 'paid'
                ? t.statusPaid
                : paymentSummary.status === 'partial'
                ? t.statusPartial
                : t.statusPending}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-mess-muted tabular-nums">
            <span>{selectedStudent.name}</span>
            <span aria-hidden="true">·</span>
            <span>
              {t.paymentsFeeLabel}: <strong className="font-mono text-mess-ink">{formatINR(paymentSummary.fee)}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {t.paymentsPaidLabel}: <strong className="font-mono text-mess-green">{formatINR(paymentSummary.paid)}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {t.paymentsDueLabel}:{' '}
              <strong
                className={`font-mono ${
                  paymentSummary.baaki > 0 ? 'text-mess-red' : 'text-mess-green'
                }`}
              >
                {formatINR(paymentSummary.baaki)}
              </strong>
            </span>
          </div>

          {paymentSummary.baaki > 0 && managerUpiId.trim() && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-mess-muted">
              <span className="font-mono">{t.studentUpiHint(managerUpiId.trim())}</span>
              <button
                type="button"
                onClick={handleCopyUpi}
                className="inline-flex items-center gap-1 font-semibold text-mess-green hover:underline cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copiedUpi ? t.studentCopiedUpiMsg : t.studentCopyUpiBtn}</span>
              </button>
            </div>
          )}
        </div>

        <div className="shrink-0">
          {paymentSummary.baaki > 0 ? (
            managerUpiId.trim() ? (
              <a
                href={buildUpiPaymentUrl(
                  managerUpiId,
                  paymentSummary.baaki,
                  selectedStudent.name,
                  currentMonthName
                )}
                className="w-full md:w-auto min-h-[52px] px-6 rounded-xl bg-mess-green hover:bg-mess-green-hover active:scale-[0.98] text-white font-bold text-sm flex items-center justify-center gap-2 transition-all whitespace-nowrap"
              >
                <IndianRupee className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {t.studentPayUpiBtn} ({formatINR(paymentSummary.baaki)})
                </span>
              </a>
            ) : (
              <p className="text-xs font-medium text-mess-amber bg-mess-amber-soft border border-mess-amber/20 rounded-xl px-4 py-2.5">
                {t.studentNoUpiMsg}
              </p>
            )
          ) : (
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-mess-green bg-mess-green-soft border border-mess-green/20 rounded-xl px-4 py-3">
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.studentFullyPaidMsg}</span>
            </div>
          )}
        </div>
      </section>
        </>
      )}

      {/* Student Picker Modal / Bottom Sheet */}
      {pickerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.pickerDialogAria}
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/45 backdrop-blur-xs"
          onClick={() => setPickerOpen(false)}
        >
          <div
            className="w-full md:max-w-lg bg-mess-surface rounded-t-3xl md:rounded-2xl border border-mess-border max-h-[82dvh] flex flex-col overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drag handle on mobile */}
            <div className="md:hidden pt-3 pb-1 flex justify-center">
              <div className="w-10 h-1.5 rounded-full bg-mess-border" />
            </div>

            <div className="px-5 py-4 border-b border-mess-border flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-mess-ink">{t.pickerTitle(TOTAL_STUDENTS)}</h2>
                <p className="text-xs text-mess-muted">{t.pickerSubtitle}</p>
              </div>
              <button
                type="button"
                aria-label={t.pickerCloseAria}
                onClick={() => setPickerOpen(false)}
                className="min-w-[44px] min-h-[44px] rounded-xl hover:bg-mess-sage flex items-center justify-center text-mess-ink cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="px-5 py-3 border-b border-mess-border bg-mess-bg">
              <div className="relative">
                <Search className="w-4 h-4 text-mess-muted absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.pickerSearchPlaceholder}
                  className="w-full min-h-[46px] pl-10 pr-4 rounded-xl border border-mess-border bg-mess-surface text-sm text-mess-ink placeholder:text-mess-muted/80"
                />
              </div>
            </div>

            <div className="overflow-y-auto flex-1 divide-y divide-mess-border">
              {filteredStudents.length === 0 ? (
                <p className="px-5 py-10 text-center text-sm text-mess-muted">
                  {t.pickerEmpty}
                </p>
              ) : (
                filteredStudents.map((student) => {
                  const isSelected = student.id === selectedStudent.id;
                  const choice = mealReplies[student.id];
                  return (
                    <button
                      key={student.id}
                      type="button"
                      onClick={() => {
                        onSelectStudent(student.id);
                        setPickerOpen(false);
                      }}
                      className={`w-full min-h-[58px] px-5 py-3 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                        isSelected ? 'bg-mess-green-soft' : 'hover:bg-mess-bg'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className={`text-sm truncate ${isSelected ? 'font-bold text-mess-green' : 'font-semibold text-mess-ink'}`}>
                          {student.name}
                        </div>
                        <div className="text-xs text-mess-muted tabular-nums">
                          {t.roomLabel(student.room)}
                        </div>
                      </div>
                      <span
                        className={`text-xs font-semibold whitespace-nowrap shrink-0 ${
                          choice === 'yes'
                            ? 'text-mess-green'
                            : choice === 'no'
                            ? 'text-mess-red'
                            : 'text-mess-muted'
                        }`}
                      >
                        {choice === 'yes'
                          ? t.statusYesShort
                          : choice === 'no'
                          ? t.statusNoShort
                          : t.statusPendingShort}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 6. Page 2 — Manager PIN Gate & Dashboard
// ============================================================================

function ManagerPinGate({
  onUnlock,
  t,
}: {
  onUnlock: () => void;
  t: TranslationPack;
}) {
  const [pin, setPin] = useState('');
  const [hasError, setHasError] = useState(false);

  const submitPin = (candidate: string) => {
    if (candidate === MANAGER_PIN) {
      setHasError(false);
      onUnlock();
    } else {
      setHasError(true);
      setPin('');
    }
  };

  const handleDigit = (digit: string) => {
    if (pin.length >= 4) return;
    const next = pin + digit;
    setPin(next);
    setHasError(false);
    if (next.length === 4) {
      window.setTimeout(() => submitPin(next), 120);
    }
  };

  const handleBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
    setHasError(false);
  };

  // Support physical keyboard entry
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        handleBackspace();
      } else if (e.key === 'Enter' && pin.length === 4) {
        submitPin(pin);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  return (
    <div className="max-w-md mx-auto py-4 md:py-10">
      <div className="bg-mess-surface border border-mess-border rounded-2xl p-6 md:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-mess-green-soft text-mess-green flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-mess-ink">
            {t.pinTitle}
          </h1>
          <p className="text-sm text-mess-muted">
            {t.pinSubtitle}
          </p>
        </div>

        {/* 4-digit visual indicator */}
        <div className="flex items-center justify-center gap-4 py-2" aria-label={t.pinEnteredAria(pin.length)}>
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < pin.length;
            return (
              <div
                key={idx}
                className={`w-12 h-14 rounded-xl border-2 flex items-center justify-center font-mono text-2xl font-bold transition-colors ${
                  filled
                    ? 'border-mess-green bg-mess-green-soft text-mess-green'
                    : hasError
                    ? 'border-mess-red bg-mess-red-soft text-mess-red'
                    : 'border-mess-border bg-mess-bg text-mess-muted'
                }`}
              >
                {filled ? '•' : ''}
              </div>
            );
          })}
        </div>

        {hasError && (
          <p role="alert" className="text-center text-sm font-medium text-mess-red bg-mess-red-soft border border-mess-red/20 rounded-xl px-4 py-2.5">
            {t.pinError}
          </p>
        )}

        {/* Big Numeric Keypad */}
        <div className="grid grid-cols-3 gap-2.5">
          {keys.map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleDigit(digit)}
              className="min-h-[60px] rounded-xl border border-mess-border bg-mess-bg hover:bg-mess-sage active:scale-[0.97] text-xl font-mono font-bold text-mess-ink transition-all cursor-pointer"
            >
              {digit}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setPin('');
              setHasError(false);
            }}
            className="min-h-[60px] rounded-xl border border-mess-border bg-mess-surface hover:bg-mess-sage text-sm font-semibold text-mess-muted transition-colors cursor-pointer"
          >
            {t.pinClear}
          </button>
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="min-h-[60px] rounded-xl border border-mess-border bg-mess-bg hover:bg-mess-sage active:scale-[0.97] text-xl font-mono font-bold text-mess-ink transition-all cursor-pointer"
          >
            0
          </button>
          <button
            type="button"
            aria-label={t.pinDeleteAria}
            onClick={handleBackspace}
            className="min-h-[60px] rounded-xl border border-mess-border bg-mess-surface hover:bg-mess-sage flex items-center justify-center text-mess-ink transition-colors cursor-pointer"
          >
            <Delete className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <p className="text-center text-xs text-mess-muted">
          {t.pinDemoHint} <span className="font-mono font-semibold text-mess-ink">1234</span>
        </p>
      </div>
    </div>
  );
}

function ManagerDashboard({
  todayDate,
  todayKey,
  meal,
  onMealChange,
  todayReplies,
  todayLogs,
  mealReplies,
  savedLog,
  onSaveLog,
  onLock,
  onGoToReport,
  defaultMonthlyFee,
  studentBilling,
  payments,
  managerUpiId,
  weeklyMenu,
  mealCutoffs,
  mealStatuses,
  feedback,
  onAddPayment,
  onDeletePayment,
  onUpdateBilling,
  onUpdateDefaultMonthlyFee,
  onUpdateUpiId,
  onSaveWeeklyMenu,
  onSaveMealCutoffs,
  t,
}: {
  todayDate: Date;
  todayKey: string;
  meal: MealType;
  onMealChange: (meal: MealType) => void;
  todayReplies: DailyReplies;
  todayLogs: DailyLogs;
  mealReplies: Record<string, ReplyChoice>;
  savedLog?: MealLog;
  onSaveLog: (cooked: number, leftover: number) => void;
  onLock: () => void;
  onGoToReport: () => void;
  defaultMonthlyFee: number;
  studentBilling: Record<string, StudentBilling>;
  payments: Record<string, PaymentEntry[]>;
  managerUpiId: string;
  weeklyMenu: Record<number, DayMenu>;
  mealCutoffs: MealCutoffConfig;
  mealStatuses: Record<MealType, MealVotingStatus>;
  feedback: Record<string, DailyFeedback>;
  onAddPayment: (studentId: string, amount: number, date: string) => void;
  onDeletePayment: (studentId: string, paymentId: string) => void;
  onUpdateBilling: (studentId: string, monthlyFee: number | undefined, phone: string) => void;
  onUpdateDefaultMonthlyFee: (nextFee: number, clearCustomOverrides?: boolean) => void;
  onUpdateUpiId: (upiId: string) => void;
  onSaveWeeklyMenu: (nextMenu: Record<number, DayMenu>) => void;
  onSaveMealCutoffs: (nextCutoffs: MealCutoffConfig) => void;
  t: TranslationPack;
}) {
  const [activeTab, setActiveTab] = useState<ManagerTab>('meals');
  const [cutoffOpen, setCutoffOpen] = useState(false);
  const [cutoffDraft, setCutoffDraft] = useState<MealCutoffConfig>(mealCutoffs);
  const [cutoffSavedNotice, setCutoffSavedNotice] = useState(false);
  const [settingsFeeInput, setSettingsFeeInput] = useState(String(defaultMonthlyFee));
  const [settingsFeeFeedback, setSettingsFeeFeedback] = useState<'saved' | 'invalid' | null>(null);

  useEffect(() => {
    setCutoffDraft(mealCutoffs);
  }, [mealCutoffs]);

  useEffect(() => {
    setSettingsFeeInput(String(defaultMonthlyFee));
  }, [defaultMonthlyFee]);

  const handleCutoffSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveMealCutoffs({
      breakfastPrevNight: cutoffDraft.breakfastPrevNight || DEFAULT_MEAL_CUTOFFS.breakfastPrevNight,
      lunchSameDay: cutoffDraft.lunchSameDay || DEFAULT_MEAL_CUTOFFS.lunchSameDay,
      dinnerSameDay: cutoffDraft.dinnerSameDay || DEFAULT_MEAL_CUTOFFS.dinnerSameDay,
    });
    setCutoffSavedNotice(true);
    window.setTimeout(() => setCutoffSavedNotice(false), 3000);
  };

  const counts = useMemo(() => countMealReplies(mealReplies), [mealReplies]);
  const calc = useMemo(
    () => calculateSuggestion(counts.yes, counts.noReply),
    [counts.yes, counts.noReply]
  );

  const [cookedInput, setCookedInput] = useState<string>(
    savedLog ? String(savedLog.cooked) : String(calc.suggested)
  );
  const [leftoverInput, setLeftoverInput] = useState<string>(
    savedLog ? String(savedLog.leftover) : '0'
  );
  const [formErrorKey, setFormErrorKey] = useState<'empty' | 'invalid' | 'leftoverExceeds' | null>(null);
  const [lastSavedLog, setLastSavedLog] = useState<{
    meal: MealType;
    cooked: number;
    leftover: number;
  } | null>(null);
  const [listFilter, setListFilter] = useState<StudentListFilter>('all');

  useEffect(() => {
    setCookedInput(savedLog ? String(savedLog.cooked) : String(calc.suggested));
    setLeftoverInput(savedLog ? String(savedLog.leftover) : '0');
    setFormErrorKey(null);
    setLastSavedLog(null);
  }, [meal]);

  const parsedCooked = Number(cookedInput);
  const parsedLeftover = Number(leftoverInput);
  const inputsAreValid =
    cookedInput.trim() !== '' &&
    leftoverInput.trim() !== '' &&
    Number.isFinite(parsedCooked) &&
    Number.isFinite(parsedLeftover) &&
    parsedCooked >= 0 &&
    parsedLeftover >= 0 &&
    parsedLeftover <= parsedCooked;

  const eatenPreview = inputsAreValid ? parsedCooked - parsedLeftover : 0;
  const wastePercentPreview =
    inputsAreValid && parsedCooked > 0 ? (parsedLeftover / parsedCooked) * 100 : 0;

  const adjustNumber = (setter: React.Dispatch<React.SetStateAction<string>>, current: string, delta: number) => {
    const base = Number.isFinite(Number(current)) && current.trim() !== '' ? Number(current) : 0;
    const next = Math.max(0, Math.round(base + delta));
    setter(String(next));
    setFormErrorKey(null);
    setLastSavedLog(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLastSavedLog(null);

    if (cookedInput.trim() === '' || leftoverInput.trim() === '') {
      setFormErrorKey('empty');
      return;
    }
    const cooked = Math.round(Number(cookedInput));
    const leftover = Math.round(Number(leftoverInput));

    if (!Number.isFinite(cooked) || !Number.isFinite(leftover) || cooked < 0 || leftover < 0) {
      setFormErrorKey('invalid');
      return;
    }
    if (leftover > cooked) {
      setFormErrorKey('leftoverExceeds');
      return;
    }

    setFormErrorKey(null);
    onSaveLog(cooked, leftover);
    setLastSavedLog({ meal, cooked, leftover });
  };

  const formErrorText =
    formErrorKey === 'empty'
      ? t.errorEmpty
      : formErrorKey === 'invalid'
      ? t.errorInvalid
      : formErrorKey === 'leftoverExceeds'
      ? t.errorLeftoverExceeds
      : null;

  const filteredStudents = useMemo(() => {
    return STUDENTS.filter((student) => {
      const choice = mealReplies[student.id];
      if (listFilter === 'all') return true;
      if (listFilter === 'yes') return choice === 'yes';
      if (listFilter === 'no') return choice === 'no';
      return !choice;
    });
  }, [listFilter, mealReplies]);

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-mess-muted">
            {t.managerKicker} · {formatWeekday(todayDate)}, {formatShortDate(todayDate, true)}
          </p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-mess-ink">
            {activeTab === 'meals'
              ? t.managerTitle
              : activeTab === 'payments'
              ? t.managerTabPayments
              : activeTab === 'menu'
              ? t.managerTabMenu
              : t.feedbackMgrTitle}
          </h1>
        </div>
        <button
          type="button"
          onClick={onLock}
          className="self-start sm:self-auto min-h-[42px] px-4 rounded-xl border border-mess-border bg-mess-surface hover:bg-mess-sage text-sm font-semibold text-mess-ink flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Lock className="w-4 h-4" aria-hidden="true" />
          <span>{t.managerLockBtn}</span>
        </button>
      </div>

      {/* Manager Sub-Navigation Tabs (Meals / Payments / Edit Menu / Feedback) */}
      <div
        role="tablist"
        aria-label={t.managerKicker}
        className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 rounded-2xl bg-mess-sage p-1.5 border border-mess-border max-w-2xl"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'meals'}
          onClick={() => setActiveTab('meals')}
          className={`flex items-center justify-center gap-1.5 sm:gap-2 min-h-[46px] px-2 sm:px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'meals'
              ? 'bg-mess-surface text-mess-green shadow-sm border border-mess-border'
              : 'text-mess-muted hover:text-mess-ink'
          }`}
        >
          <UtensilsCrossed className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t.managerTabMeals}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'payments'}
          onClick={() => setActiveTab('payments')}
          className={`flex items-center justify-center gap-1.5 sm:gap-2 min-h-[46px] px-2 sm:px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'payments'
              ? 'bg-mess-surface text-mess-green shadow-sm border border-mess-border'
              : 'text-mess-muted hover:text-mess-ink'
          }`}
        >
          <IndianRupee className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t.managerTabPayments}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'menu'}
          onClick={() => setActiveTab('menu')}
          className={`flex items-center justify-center gap-1.5 sm:gap-2 min-h-[46px] px-2 sm:px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'menu'
              ? 'bg-mess-surface text-mess-green shadow-sm border border-mess-border'
              : 'text-mess-muted hover:text-mess-ink'
          }`}
        >
          <Pencil className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t.managerTabMenu}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'feedback'}
          onClick={() => setActiveTab('feedback')}
          className={`flex items-center justify-center gap-1.5 sm:gap-2 min-h-[46px] px-2 sm:px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'feedback'
              ? 'bg-mess-surface text-mess-green shadow-sm border border-mess-border'
              : 'text-mess-muted hover:text-mess-ink'
          }`}
        >
          <ThumbsUp className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t.managerTabFeedback}</span>
        </button>
      </div>

      {activeTab === 'payments' ? (
        <ManagerPaymentsTab
          todayDate={todayDate}
          todayKey={todayKey}
          defaultMonthlyFee={defaultMonthlyFee}
          studentBilling={studentBilling}
          payments={payments}
          managerUpiId={managerUpiId}
          onAddPayment={onAddPayment}
          onDeletePayment={onDeletePayment}
          onUpdateBilling={onUpdateBilling}
          onUpdateDefaultMonthlyFee={onUpdateDefaultMonthlyFee}
          onUpdateUpiId={onUpdateUpiId}
          t={t}
        />
      ) : activeTab === 'menu' ? (
        <ManagerMenuTab
          todayDate={todayDate}
          weeklyMenu={weeklyMenu}
          onSaveWeeklyMenu={onSaveWeeklyMenu}
          t={t}
        />
      ) : activeTab === 'feedback' ? (
        <ManagerFeedbackTab
          todayKey={todayKey}
          feedback={feedback}
          weeklyMenu={weeklyMenu}
          t={t}
        />
      ) : (
        <>
          {/* All 3 Meals Quick Overview (Breakfast, Lunch, Dinner) */}
          <section className="space-y-2.5">
            <h2 className="text-sm font-bold text-mess-ink">{t.allMealsTodayTitle}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {MEAL_ORDER.map((m) => {
                const mReplies = todayReplies[m] ?? {};
                const mCounts = countMealReplies(mReplies);
                const mCalc = calculateSuggestion(mCounts.yes, mCounts.noReply);
                const mLog = todayLogs[m];
                const isSelected = meal === m;
                const MealIcon = m === 'breakfast' ? Coffee : m === 'lunch' ? Sun : Moon;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onMealChange(m)}
                    className={`text-left rounded-2xl border p-4 space-y-2.5 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-mess-green-soft/60 border-mess-green shadow-xs'
                        : 'bg-mess-surface border-mess-border hover:bg-mess-bg'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`inline-flex items-center gap-1.5 text-sm font-bold ${isSelected ? 'text-mess-green' : 'text-mess-ink'}`}>
                        <MealIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{getMealLabel(m, t)}</span>
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold whitespace-nowrap ${
                          mealStatuses[m].isOpen
                            ? 'bg-mess-green-soft text-mess-green'
                            : 'bg-mess-red-soft text-mess-red'
                        }`}
                      >
                        {mealStatuses[m].isOpen ? (
                          <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                        ) : (
                          <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                        )}
                        <span>
                          {mealStatuses[m].isOpen ? t.votingOpenBadge : t.votingClosedBadge}
                        </span>
                      </span>
                    </div>

                    <p className="text-[11px] text-mess-muted tabular-nums">
                      {mealStatuses[m].cutoffTimeLabel}
                      {mealStatuses[m].isPrevNight ? ` (${t.prevNightSuffix})` : ''} ·{' '}
                      {mLog ? t.allMealsLoggedShort : t.allMealsPendingShort}
                    </p>

                    <div className="grid grid-cols-3 gap-2 text-xs tabular-nums">
                      <div>
                        <div className="text-mess-muted">{t.statusYesShort}</div>
                        <div className="font-mono font-bold text-base text-mess-green">{mCounts.yes}</div>
                      </div>
                      <div>
                        <div className="text-mess-muted">{t.statusNoShort}</div>
                        <div className="font-mono font-bold text-base text-mess-red">{mCounts.no}</div>
                      </div>
                      <div>
                        <div className="text-mess-muted">{t.statusPendingShort}</div>
                        <div className="font-mono font-bold text-base text-mess-amber">{mCounts.noReply}</div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-mess-border/70 flex items-center justify-between text-xs">
                      <span className="text-mess-muted font-medium">{t.allMealsSuggestedShort}</span>
                      <span className="font-mono font-bold text-mess-ink tabular-nums">
                        {mCalc.suggested} {t.platesUnit}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Manager Voting Cutoff Settings */}
          <section className="bg-mess-surface border border-mess-border rounded-2xl p-4 md:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2">
                  <Settings className="w-4 h-4 text-mess-green shrink-0" aria-hidden="true" />
                  <h2 className="text-sm md:text-base font-bold text-mess-ink">
                    {t.paymentsSettingsTitle}
                  </h2>
                </div>
                <p className="text-xs text-mess-muted tabular-nums">
                  {t.paymentsDefaultFeeLabel}: <strong className="font-mono text-mess-ink">{formatINR(defaultMonthlyFee)}</strong> ·{' '}
                  {t.mealBreakfastShort}: {formatTime12h(mealCutoffs.breakfastPrevNight, DEFAULT_MEAL_CUTOFFS.breakfastPrevNight)} ({t.prevNightSuffix}) ·{' '}
                  {t.mealLunchShort}: {formatTime12h(mealCutoffs.lunchSameDay, DEFAULT_MEAL_CUTOFFS.lunchSameDay)} ·{' '}
                  {t.mealDinnerShort}: {formatTime12h(mealCutoffs.dinnerSameDay, DEFAULT_MEAL_CUTOFFS.dinnerSameDay)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCutoffOpen((v) => !v)}
                className="min-h-[40px] px-3.5 rounded-xl border border-mess-border bg-mess-bg hover:bg-mess-sage text-xs font-semibold text-mess-ink whitespace-nowrap cursor-pointer transition-colors"
              >
                {cutoffOpen ? t.cutoffHideBtn : t.cutoffEditBtn}
              </button>
            </div>

            {cutoffOpen && (
              <div className="pt-3 border-t border-mess-border space-y-5">
                {/* Monthly Fee (₹) Default Setting */}
                <div className="rounded-xl border border-mess-border bg-mess-bg p-3.5 space-y-2">
                  <label
                    htmlFor="manager-settings-fee-input"
                    className="block text-xs font-bold text-mess-ink"
                  >
                    {t.paymentsDefaultFeeLabel}
                  </label>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <input
                      id="manager-settings-fee-input"
                      type="number"
                      min={0}
                      inputMode="numeric"
                      value={settingsFeeInput}
                      onChange={(e) => {
                        setSettingsFeeInput(e.target.value);
                        setSettingsFeeFeedback(null);
                      }}
                      className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-mess-border bg-mess-surface text-sm font-mono font-bold text-mess-ink tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const parsedFee = Math.round(Number(settingsFeeInput));
                        if (!settingsFeeInput.trim() || !Number.isFinite(parsedFee) || parsedFee < 0) {
                          setSettingsFeeFeedback('invalid');
                          return;
                        }
                        onUpdateDefaultMonthlyFee(parsedFee);
                        setSettingsFeeFeedback('saved');
                        window.setTimeout(() => setSettingsFeeFeedback(null), 2500);
                      }}
                      className="min-h-[44px] px-5 rounded-xl bg-mess-green hover:bg-mess-green-hover text-white text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer"
                    >
                      {t.paymentsDefaultFeeSaveBtn}
                    </button>
                  </div>
                  <p className="text-[11px] text-mess-muted">{t.paymentsDefaultFeeHelper}</p>
                  {settingsFeeFeedback === 'saved' && (
                    <p className="text-xs font-semibold text-mess-green">
                      {t.paymentsDefaultFeeSavedMsg(formatINR(defaultMonthlyFee))}
                    </p>
                  )}
                  {settingsFeeFeedback === 'invalid' && (
                    <p role="alert" className="text-xs font-semibold text-mess-red">
                      {t.paymentsDefaultFeeInvalidMsg}
                    </p>
                  )}
                </div>

                <form onSubmit={handleCutoffSave} className="space-y-4">
                  <p className="text-xs font-bold text-mess-ink">{t.cutoffSettingsTitle}</p>
                  <p className="text-xs text-mess-muted">
                    {t.cutoffSettingsSub} {t.cutoffHelperText}
                  </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="cutoff-breakfast"
                      className="block text-xs font-semibold text-mess-ink"
                    >
                      {t.cutoffBreakfastLabel}
                    </label>
                    <input
                      id="cutoff-breakfast"
                      type="time"
                      value={cutoffDraft.breakfastPrevNight}
                      onChange={(e) => {
                        setCutoffDraft((prev) => ({ ...prev, breakfastPrevNight: e.target.value }));
                        setCutoffSavedNotice(false);
                      }}
                      className="w-full min-h-[46px] px-3 rounded-xl border border-mess-border bg-mess-bg text-sm font-mono font-semibold text-mess-ink"
                    />
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="cutoff-lunch"
                      className="block text-xs font-semibold text-mess-ink"
                    >
                      {t.cutoffLunchLabel}
                    </label>
                    <input
                      id="cutoff-lunch"
                      type="time"
                      value={cutoffDraft.lunchSameDay}
                      onChange={(e) => {
                        setCutoffDraft((prev) => ({ ...prev, lunchSameDay: e.target.value }));
                        setCutoffSavedNotice(false);
                      }}
                      className="w-full min-h-[46px] px-3 rounded-xl border border-mess-border bg-mess-bg text-sm font-mono font-semibold text-mess-ink"
                    />
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="cutoff-dinner"
                      className="block text-xs font-semibold text-mess-ink"
                    >
                      {t.cutoffDinnerLabel}
                    </label>
                    <input
                      id="cutoff-dinner"
                      type="time"
                      value={cutoffDraft.dinnerSameDay}
                      onChange={(e) => {
                        setCutoffDraft((prev) => ({ ...prev, dinnerSameDay: e.target.value }));
                        setCutoffSavedNotice(false);
                      }}
                      className="w-full min-h-[46px] px-3 rounded-xl border border-mess-border bg-mess-bg text-sm font-mono font-semibold text-mess-ink"
                    />
                  </div>
                </div>

                {cutoffSavedNotice && (
                  <p
                    role="status"
                    className="text-xs font-semibold text-mess-green flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t.cutoffSavedMsg}</span>
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="submit"
                    className="min-h-[44px] px-5 rounded-xl bg-mess-green hover:bg-mess-green-hover text-white text-sm font-bold cursor-pointer"
                  >
                    {t.cutoffSaveBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCutoffDraft({ ...DEFAULT_MEAL_CUTOFFS });
                      onSaveMealCutoffs({ ...DEFAULT_MEAL_CUTOFFS });
                      setCutoffSavedNotice(true);
                      window.setTimeout(() => setCutoffSavedNotice(false), 3000);
                    }}
                    className="min-h-[44px] px-4 rounded-xl border border-mess-border bg-mess-bg hover:bg-mess-sage text-xs font-semibold text-mess-ink cursor-pointer"
                  >
                    {t.cutoffResetBtn}
                  </button>
                </div>
              </form>
              </div>
            )}
          </section>

          {/* Meal Toggle */}
          <div className="max-w-lg">
            <MealToggle meal={meal} onChange={onMealChange} statuses={mealStatuses} t={t} />
          </div>

      {/* 3 Count Summary Row */}
      <section aria-label={t.countsAria} className="grid grid-cols-3 gap-3 md:gap-4">
        <div className="bg-mess-surface border border-mess-border rounded-2xl p-4 md:p-5">
          <p className="text-xs md:text-sm font-medium text-mess-muted">{t.countYesLabel}</p>
          <p className="mt-1 font-mono text-3xl md:text-4xl font-bold text-mess-green tabular-nums">
            {counts.yes}
          </p>
          <p className="mt-1 text-xs text-mess-muted tabular-nums">
            {t.percentStudents(Math.round((counts.yes / TOTAL_STUDENTS) * 100))}
          </p>
        </div>

        <div className="bg-mess-surface border border-mess-border rounded-2xl p-4 md:p-5">
          <p className="text-xs md:text-sm font-medium text-mess-muted">{t.countNoLabel}</p>
          <p className="mt-1 font-mono text-3xl md:text-4xl font-bold text-mess-red tabular-nums">
            {counts.no}
          </p>
          <p className="mt-1 text-xs text-mess-muted tabular-nums">
            {t.percentStudents(Math.round((counts.no / TOTAL_STUDENTS) * 100))}
          </p>
        </div>

        <div className="bg-mess-surface border border-mess-border rounded-2xl p-4 md:p-5">
          <p className="text-xs md:text-sm font-medium text-mess-muted">{t.countNoReplyLabel}</p>
          <p className="mt-1 font-mono text-3xl md:text-4xl font-bold text-mess-amber tabular-nums">
            {counts.noReply}
          </p>
          <p className="mt-1 text-xs text-mess-muted tabular-nums">
            {t.percentStudents(Math.round((counts.noReply / TOTAL_STUDENTS) * 100))}
          </p>
        </div>
      </section>

      {/* Main Split: Suggestion Hero + Entry Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
        {/* Suggested Plates Focal Anchor */}
        <section className="lg:col-span-5 bg-mess-green text-white rounded-2xl p-6 flex flex-col justify-between gap-6">
          <div className="space-y-2">
            <p className="text-sm font-medium text-white/85">
              {t.suggestedTitle(getMealLabel(meal, t))}
            </p>
            <div className="flex items-baseline gap-2.5">
              <span className="font-mono text-5xl md:text-6xl font-bold tracking-tight tabular-nums">
                {calc.suggested}
              </span>
              <span className="text-lg font-medium text-white/85">{t.platesUnit}</span>
            </div>
            <p className="text-xs text-white/80">
              {t.suggestedSavingsNote(Math.max(0, TOTAL_STUDENTS - calc.suggested))}
            </p>
          </div>

          {/* Transparent Formula Breakdown */}
          <div className="border-t border-white/20 pt-4 space-y-2 text-sm">
            <div className="flex items-center justify-between text-white/90">
              <span>{t.formulaYes}</span>
              <span className="font-mono font-semibold tabular-nums">{counts.yes}</span>
            </div>
            <div className="flex items-center justify-between text-white/90">
              <span>{t.formulaHalfNoReply(counts.noReply)}</span>
              <span className="font-mono font-semibold tabular-nums">
                +{formatOneDecimal(calc.halfNoReply)}
              </span>
            </div>
            <div className="flex items-center justify-between text-white/90">
              <span>{t.formulaBuffer}</span>
              <span className="font-mono font-semibold tabular-nums">
                +{formatOneDecimal(calc.buffer)}
              </span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-white/20 font-bold text-white">
              <span>{t.formulaTotal}</span>
              <span className="font-mono tabular-nums">{calc.suggested} {t.platesUnit}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setCookedInput(String(calc.suggested));
              setFormErrorKey(null);
              setLastSavedLog(null);
            }}
            className="w-full min-h-[48px] rounded-xl bg-white text-mess-green hover:bg-mess-green-soft font-bold text-sm transition-colors cursor-pointer"
          >
            {t.fillSuggestedBtn(calc.suggested)}
          </button>
        </section>

        {/* Plates Cooked & Leftover Entry Form */}
        <section className="lg:col-span-7 bg-mess-surface border border-mess-border rounded-2xl p-5 md:p-6 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-mess-ink">
                {t.entryTitle}
              </h2>
              <p className="text-xs text-mess-muted mt-0.5">
                {savedLog
                  ? t.entryPrevSaved(savedLog.cooked, savedLog.leftover)
                  : t.entryNotEntered(getMealLabel(meal, t))}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Cooked Plates */}
              <div className="space-y-2">
                <label htmlFor="cooked-input" className="block text-sm font-semibold text-mess-ink">
                  {t.cookedLabel}
                </label>
                <div className="flex items-stretch gap-2">
                  <button
                    type="button"
                    aria-label={t.cookedDecAria}
                    onClick={() => adjustNumber(setCookedInput, cookedInput, -1)}
                    className="min-w-[48px] min-h-[56px] rounded-xl border border-mess-border bg-mess-bg hover:bg-mess-sage flex items-center justify-center text-mess-ink cursor-pointer"
                  >
                    <Minus className="w-5 h-5" aria-hidden="true" />
                  </button>
                  <input
                    id="cooked-input"
                    type="number"
                    min={0}
                    max={200}
                    inputMode="numeric"
                    value={cookedInput}
                    onChange={(e) => {
                      setCookedInput(e.target.value);
                      setFormErrorKey(null);
                      setLastSavedLog(null);
                    }}
                    className="w-full min-w-0 min-h-[56px] rounded-xl border border-mess-border bg-mess-bg px-3 text-center font-mono text-2xl font-bold text-mess-ink tabular-nums"
                  />
                  <button
                    type="button"
                    aria-label={t.cookedIncAria}
                    onClick={() => adjustNumber(setCookedInput, cookedInput, 1)}
                    className="min-w-[48px] min-h-[56px] rounded-xl border border-mess-border bg-mess-bg hover:bg-mess-sage flex items-center justify-center text-mess-ink cursor-pointer"
                  >
                    <Plus className="w-5 h-5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Leftover Plates */}
              <div className="space-y-2">
                <label htmlFor="leftover-input" className="block text-sm font-semibold text-mess-ink">
                  {t.leftoverLabel}
                </label>
                <div className="flex items-stretch gap-2">
                  <button
                    type="button"
                    aria-label={t.leftoverDecAria}
                    onClick={() => adjustNumber(setLeftoverInput, leftoverInput, -1)}
                    className="min-w-[48px] min-h-[56px] rounded-xl border border-mess-border bg-mess-bg hover:bg-mess-sage flex items-center justify-center text-mess-ink cursor-pointer"
                  >
                    <Minus className="w-5 h-5" aria-hidden="true" />
                  </button>
                  <input
                    id="leftover-input"
                    type="number"
                    min={0}
                    max={200}
                    inputMode="numeric"
                    value={leftoverInput}
                    onChange={(e) => {
                      setLeftoverInput(e.target.value);
                      setFormErrorKey(null);
                      setLastSavedLog(null);
                    }}
                    className="w-full min-w-0 min-h-[56px] rounded-xl border border-mess-border bg-mess-bg px-3 text-center font-mono text-2xl font-bold text-mess-ink tabular-nums"
                  />
                  <button
                    type="button"
                    aria-label={t.leftoverIncAria}
                    onClick={() => adjustNumber(setLeftoverInput, leftoverInput, 1)}
                    className="min-w-[48px] min-h-[56px] rounded-xl border border-mess-border bg-mess-bg hover:bg-mess-sage flex items-center justify-center text-mess-ink cursor-pointer"
                  >
                    <Plus className="w-5 h-5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Live Calculation Preview */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 rounded-xl bg-mess-bg border border-mess-border text-sm">
              <span className="text-mess-muted">
                {t.eatenLabel}{' '}
                <strong className="font-mono text-mess-ink tabular-nums">
                  {inputsAreValid ? `${eatenPreview} ${t.platesUnit}` : '—'}
                </strong>
              </span>
              <span className="text-mess-muted">
                {t.wasteLabel}{' '}
                <strong
                  className={`font-mono tabular-nums ${
                    wastePercentPreview > 15 ? 'text-mess-red' : 'text-mess-green'
                  }`}
                >
                  {inputsAreValid ? `${wastePercentPreview.toFixed(1)}%` : '—'}
                </strong>
              </span>
            </div>

            {formErrorText && (
              <p role="alert" className="text-sm font-medium text-mess-red bg-mess-red-soft border border-mess-red/20 rounded-xl px-4 py-2.5">
                {formErrorText}
              </p>
            )}

            {lastSavedLog && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm font-medium text-mess-green bg-mess-green-soft border border-mess-green/20 rounded-xl px-4 py-3">
                <span>
                  {t.saveSuccessMsg(
                    getMealLabel(lastSavedLog.meal, t),
                    lastSavedLog.cooked,
                    lastSavedLog.leftover
                  )}
                </span>
                <button
                  type="button"
                  onClick={onGoToReport}
                  className="text-mess-green font-bold underline underline-offset-2 whitespace-nowrap self-start sm:self-auto cursor-pointer"
                >
                  {t.viewReportLink}
                </button>
              </div>
            )}

            <button
              type="submit"
              className="w-full min-h-[54px] rounded-xl bg-mess-green hover:bg-mess-green-hover active:scale-[0.99] text-white font-bold text-base transition-all cursor-pointer"
            >
              {savedLog ? t.updateRecordBtn : t.saveRecordBtn}
            </button>
          </form>
        </section>
      </div>

      {/* Student Replies Breakdown List */}
      <section className="bg-mess-surface border border-mess-border rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-mess-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-mess-green shrink-0" aria-hidden="true" />
            <h2 className="text-base font-bold text-mess-ink">
              {t.studentsListTitle(getMealLabel(meal, t))}
            </h2>
          </div>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-mess-bg border border-mess-border overflow-x-auto">
            {(
              [
                { id: 'all', label: t.filterAll(TOTAL_STUDENTS) },
                { id: 'yes', label: t.filterYes(counts.yes) },
                { id: 'no', label: t.filterNo(counts.no) },
                { id: 'pending', label: t.filterPending(counts.noReply) },
              ] as Array<{ id: StudentListFilter; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setListFilter(tab.id)}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  listFilter === tab.id
                    ? 'bg-mess-surface text-mess-ink shadow-xs border border-mess-border'
                    : 'text-mess-muted hover:text-mess-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-y divide-mess-border sm:divide-y-0">
          {filteredStudents.length === 0 ? (
            <p className="col-span-full px-5 py-8 text-center text-sm text-mess-muted">
              {t.studentsListEmpty}
            </p>
          ) : (
            filteredStudents.map((student) => {
              const choice = mealReplies[student.id];
              return (
                <div
                  key={student.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-3 sm:border-b sm:border-mess-border"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-mess-ink truncate">
                      {student.name}
                    </p>
                    <p className="text-xs text-mess-muted tabular-nums">{t.roomLabel(student.room)}</p>
                  </div>
                  <span
                    className={`text-xs font-semibold whitespace-nowrap shrink-0 ${
                      choice === 'yes'
                        ? 'text-mess-green'
                        : choice === 'no'
                        ? 'text-mess-red'
                        : 'text-mess-amber'
                    }`}
                  >
                    {choice === 'yes' ? t.btnYes : choice === 'no' ? t.btnNo : t.statusNoReplyFull}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </section>
        </>
      )}
    </div>
  );
}

// ============================================================================
// 6b. Manager Payments Tab (Fees, Paid/Baaki, WhatsApp, UPI Settings, CSV)
// ============================================================================

function ManagerPaymentsTab({
  todayDate,
  todayKey,
  defaultMonthlyFee,
  studentBilling,
  payments,
  managerUpiId,
  onAddPayment,
  onDeletePayment,
  onUpdateBilling,
  onUpdateDefaultMonthlyFee,
  onUpdateUpiId,
  t,
}: {
  todayDate: Date;
  todayKey: string;
  defaultMonthlyFee: number;
  studentBilling: Record<string, StudentBilling>;
  payments: Record<string, PaymentEntry[]>;
  managerUpiId: string;
  onAddPayment: (studentId: string, amount: number, date: string) => void;
  onDeletePayment: (studentId: string, paymentId: string) => void;
  onUpdateBilling: (studentId: string, monthlyFee: number | undefined, phone: string) => void;
  onUpdateDefaultMonthlyFee: (nextFee: number, clearCustomOverrides?: boolean) => void;
  onUpdateUpiId: (upiId: string) => void;
  t: TranslationPack;
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<PaymentFilter>('all');

  // Manager Settings: default Monthly Fee & UPI ID
  const [feeDefaultInput, setFeeDefaultInput] = useState(String(defaultMonthlyFee));
  const [feeDefaultFeedback, setFeeDefaultFeedback] = useState<'saved' | 'invalid' | null>(null);
  const [upiInput, setUpiInput] = useState(managerUpiId);
  const [upiFeedback, setUpiFeedback] = useState<'saved' | 'invalid' | null>(null);

  useEffect(() => {
    setFeeDefaultInput(String(defaultMonthlyFee));
  }, [defaultMonthlyFee]);

  useEffect(() => {
    setUpiInput(managerUpiId);
  }, [managerUpiId]);

  // "Payment mila" modal state
  const [paymentModalStudentId, setPaymentModalStudentId] = useState<string | null>(null);
  const [payAmountInput, setPayAmountInput] = useState('');
  const [payDateInput, setPayDateInput] = useState(todayKey);
  const [payErrorKey, setPayErrorKey] = useState<'amount' | 'date' | null>(null);

  // Edit fee / phone modal state
  const [editStudentId, setEditStudentId] = useState<string | null>(null);
  const [editFeeInput, setEditFeeInput] = useState('');
  const [editPhoneInput, setEditPhoneInput] = useState('');
  const [editErrorKey, setEditErrorKey] = useState<'fee' | 'phone' | null>(null);

  const monthName = useMemo(
    () => todayDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
    [todayDate]
  );

  const rows = useMemo(() => {
    return STUDENTS.map((student) => ({
      student,
      ...getStudentPaymentSummary(
        student.id,
        studentBilling,
        payments,
        defaultMonthlyFee
      ),
    }));
  }, [studentBilling, payments, defaultMonthlyFee]);

  const customFeeCount = useMemo(
    () => rows.filter((r) => r.isCustomFee).length,
    [rows]
  );

  const summary = useMemo(() => {
    let totalCollected = 0;
    let totalPending = 0;
    let paidCount = 0;
    let partialCount = 0;
    let pendingCount = 0;

    for (const row of rows) {
      totalCollected += row.paid;
      totalPending += row.baaki;
      if (row.status === 'paid') paidCount += 1;
      else if (row.status === 'partial') partialCount += 1;
      else pendingCount += 1;
    }

    return {
      totalCollected,
      totalPending,
      studentsPending: partialCount + pendingCount,
      paidCount,
      partialCount,
      pendingCount,
    };
  }, [rows]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rows.filter((row) => {
      if (statusFilter !== 'all' && row.status !== statusFilter) return false;
      if (!q) return true;
      return (
        row.student.name.toLowerCase().includes(q) ||
        row.student.room.includes(q) ||
        row.phone.toLowerCase().includes(q)
      );
    });
  }, [rows, statusFilter, searchQuery]);

  const handleSaveDefaultFee = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedFee = Math.round(Number(feeDefaultInput));
    if (!feeDefaultInput.trim() || !Number.isFinite(parsedFee) || parsedFee < 0) {
      setFeeDefaultFeedback('invalid');
      return;
    }
    onUpdateDefaultMonthlyFee(parsedFee);
    setFeeDefaultFeedback('saved');
    window.setTimeout(() => setFeeDefaultFeedback(null), 2500);
  };

  const handleApplyFeeToAll = () => {
    const parsedFee = Math.round(Number(feeDefaultInput));
    if (!feeDefaultInput.trim() || !Number.isFinite(parsedFee) || parsedFee < 0) {
      setFeeDefaultFeedback('invalid');
      return;
    }
    onUpdateDefaultMonthlyFee(parsedFee, true);
    setFeeDefaultFeedback('saved');
    window.setTimeout(() => setFeeDefaultFeedback(null), 2500);
  };

  const handleSaveUpi = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = upiInput.trim();
    if (cleaned !== '' && !cleaned.includes('@')) {
      setUpiFeedback('invalid');
      return;
    }
    onUpdateUpiId(cleaned);
    setUpiFeedback('saved');
    window.setTimeout(() => setUpiFeedback(null), 2200);
  };

  const openPaymentModal = (studentId: string, suggestedDue: number) => {
    setPaymentModalStudentId(studentId);
    setPayAmountInput(suggestedDue > 0 ? String(suggestedDue) : '');
    setPayDateInput(todayKey);
    setPayErrorKey(null);
  };

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentModalStudentId) return;
    const amount = Math.round(Number(payAmountInput));
    if (!payAmountInput.trim() || !Number.isFinite(amount) || amount <= 0) {
      setPayErrorKey('amount');
      return;
    }
    if (!payDateInput || !/^\d{4}-\d{2}-\d{2}$/.test(payDateInput)) {
      setPayErrorKey('date');
      return;
    }
    onAddPayment(paymentModalStudentId, amount, payDateInput);
    setPaymentModalStudentId(null);
    setPayErrorKey(null);
  };

  const openEditModal = (studentId: string, fee: number, phone: string) => {
    setEditStudentId(studentId);
    setEditFeeInput(String(fee));
    setEditPhoneInput(phone);
    setEditErrorKey(null);
  };

  const handleSaveBilling = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editStudentId) return;
    const fee = Math.round(Number(editFeeInput));
    if (!editFeeInput.trim() || !Number.isFinite(fee) || fee < 0) {
      setEditErrorKey('fee');
      return;
    }
    const phoneDigits = editPhoneInput.replace(/\D/g, '');
    if (phoneDigits.length !== 10) {
      setEditErrorKey('phone');
      return;
    }
    onUpdateBilling(
      editStudentId,
      fee === defaultMonthlyFee ? undefined : fee,
      phoneDigits
    );
    setEditStudentId(null);
    setEditErrorKey(null);
  };

  const handleDownloadCsv = () => {
    const header = [
      'Student ID',
      'Name',
      'Room',
      'Phone',
      'Monthly Fee (INR)',
      'Paid (INR)',
      'Baaki (INR)',
      'Status',
      'Last Payment Date',
      'Payments Count',
    ];
    const lines = [
      header.map(csvSafeCell).join(','),
      ...rows.map((row) =>
        [
          row.student.id,
          row.student.name,
          row.student.room,
          row.phone,
          row.fee,
          row.paid,
          row.baaki,
          row.status === 'paid' ? 'Paid' : row.status === 'partial' ? 'Partial' : 'Pending',
          row.lastDate,
          row.entries.length,
        ]
          .map(csvSafeCell)
          .join(',')
      ),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mess-payments-${todayKey.slice(0, 7)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const activePaymentRow = paymentModalStudentId
    ? rows.find((r) => r.student.id === paymentModalStudentId) ?? null
    : null;

  const activeEditRow = editStudentId
    ? rows.find((r) => r.student.id === editStudentId) ?? null
    : null;

  return (
    <div className="space-y-6">
      {/* Top Summary KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
        <div className="bg-mess-green text-white rounded-2xl p-5 space-y-1">
          <p className="text-xs md:text-sm font-medium text-white/85">{t.paymentsKpiCollected}</p>
          <p className="font-mono text-3xl md:text-4xl font-bold tracking-tight tabular-nums">
            {formatINR(summary.totalCollected)}
          </p>
          <p className="text-xs text-white/80 tabular-nums">
            {t.paymentsKpiStudentsSub(summary.paidCount, TOTAL_STUDENTS)}
          </p>
        </div>

        <div className="bg-mess-surface border border-mess-border rounded-2xl p-5 space-y-1">
          <p className="text-xs md:text-sm font-medium text-mess-muted">{t.paymentsKpiPending}</p>
          <p className="font-mono text-3xl md:text-4xl font-bold text-mess-red tabular-nums">
            {formatINR(summary.totalPending)}
          </p>
          <p className="text-xs text-mess-muted tabular-nums">
            {monthName}
          </p>
        </div>

        <div className="bg-mess-surface border border-mess-border rounded-2xl p-5 space-y-1">
          <p className="text-xs md:text-sm font-medium text-mess-muted">{t.paymentsKpiStudentsPending}</p>
          <p className="font-mono text-3xl md:text-4xl font-bold text-mess-amber tabular-nums">
            {summary.studentsPending}
          </p>
          <p className="text-xs text-mess-muted tabular-nums">
            {t.statusPartial}: {summary.partialCount} · {t.statusPending}: {summary.pendingCount}
          </p>
        </div>
      </section>

      {/* Manager Settings (Monthly Fee & UPI ID) + Download CSV */}
      <section className="bg-mess-surface border border-mess-border rounded-2xl p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-mess-ink">
            <Settings className="w-4 h-4 text-mess-green shrink-0" aria-hidden="true" />
            <span>{t.paymentsSettingsTitle}</span>
          </div>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="min-h-[42px] px-4 rounded-xl border border-mess-border bg-mess-bg hover:bg-mess-sage text-sm font-semibold text-mess-ink flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Download className="w-4 h-4 text-mess-green shrink-0" aria-hidden="true" />
            <span>{t.paymentsDownloadCsvBtn}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-1 border-t border-mess-border">
          {/* Default Monthly Fee (₹) */}
          <form onSubmit={handleSaveDefaultFee} className="space-y-2 pt-3 lg:pt-2">
            <label htmlFor="manager-default-fee-input" className="block text-xs font-semibold text-mess-ink">
              {t.paymentsDefaultFeeLabel}
            </label>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                id="manager-default-fee-input"
                type="number"
                min={0}
                inputMode="numeric"
                value={feeDefaultInput}
                onChange={(e) => {
                  setFeeDefaultInput(e.target.value);
                  setFeeDefaultFeedback(null);
                }}
                className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-mess-border bg-mess-bg text-sm font-mono font-bold text-mess-ink tabular-nums"
              />
              <button
                type="submit"
                className="min-h-[44px] px-5 rounded-xl bg-mess-green hover:bg-mess-green-hover text-white text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.paymentsDefaultFeeSaveBtn}
              </button>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] text-mess-muted">{t.paymentsDefaultFeeHelper}</p>
              {customFeeCount > 0 && (
                <button
                  type="button"
                  onClick={handleApplyFeeToAll}
                  className="text-[11px] font-semibold text-mess-green hover:underline whitespace-nowrap cursor-pointer"
                >
                  {t.paymentsDefaultFeeApplyAllBtn(customFeeCount)}
                </button>
              )}
            </div>
            {feeDefaultFeedback === 'saved' && (
              <p className="text-xs font-medium text-mess-green">
                {t.paymentsDefaultFeeSavedMsg(formatINR(defaultMonthlyFee))}
              </p>
            )}
            {feeDefaultFeedback === 'invalid' && (
              <p role="alert" className="text-xs font-medium text-mess-red">
                {t.paymentsDefaultFeeInvalidMsg}
              </p>
            )}
          </form>

          {/* Manager UPI ID */}
          <form onSubmit={handleSaveUpi} className="space-y-2 pt-3 lg:pt-2">
            <label htmlFor="manager-upi-input" className="block text-xs font-semibold text-mess-ink">
              {t.paymentsUpiLabel}
            </label>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                id="manager-upi-input"
                type="text"
                value={upiInput}
                onChange={(e) => {
                  setUpiInput(e.target.value);
                  setUpiFeedback(null);
                }}
                placeholder={t.paymentsUpiPlaceholder}
                className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-mess-border bg-mess-bg text-sm font-mono text-mess-ink"
              />
              <button
                type="submit"
                className="min-h-[44px] px-5 rounded-xl bg-mess-green hover:bg-mess-green-hover text-white text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.paymentsUpiSaveBtn}
              </button>
            </div>
            {upiFeedback === 'saved' && (
              <p className="text-xs font-medium text-mess-green">{t.paymentsUpiSavedMsg}</p>
            )}
            {upiFeedback === 'invalid' && (
              <p role="alert" className="text-xs font-medium text-mess-red">{t.paymentsUpiInvalidMsg}</p>
            )}
          </form>
        </div>
      </section>

      {/* Students Payments List */}
      <section className="bg-mess-surface border border-mess-border rounded-2xl overflow-hidden">
        <div className="p-4 md:p-5 border-b border-mess-border flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-mess-muted absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.paymentsSearchPlaceholder}
              className="w-full min-h-[42px] pl-10 pr-4 rounded-xl border border-mess-border bg-mess-bg text-sm text-mess-ink placeholder:text-mess-muted/80"
            />
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-mess-bg border border-mess-border overflow-x-auto">
            {(
              [
                { id: 'all', label: t.paymentsFilterAll(TOTAL_STUDENTS) },
                { id: 'paid', label: t.paymentsFilterPaid(summary.paidCount) },
                { id: 'partial', label: t.paymentsFilterPartial(summary.partialCount) },
                { id: 'pending', label: t.paymentsFilterPending(summary.pendingCount) },
              ] as Array<{ id: PaymentFilter; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-mess-surface text-mess-ink shadow-xs border border-mess-border'
                    : 'text-mess-muted hover:text-mess-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-mess-border">
          {filteredRows.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-mess-muted">
              {t.paymentsEmpty}
            </p>
          ) : (
            filteredRows.map((row) => {
              const badgeClasses =
                row.status === 'paid'
                  ? 'bg-mess-green-soft text-mess-green'
                  : row.status === 'partial'
                  ? 'bg-mess-amber-soft text-mess-amber'
                  : 'bg-mess-red-soft text-mess-red';
              const badgeLabel =
                row.status === 'paid'
                  ? t.statusPaid
                  : row.status === 'partial'
                  ? t.statusPartial
                  : t.statusPending;

              return (
                <div
                  key={row.student.id}
                  className="p-4 md:px-5 md:py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-mess-bg/60 transition-colors"
                >
                  {/* Student Info + Numbers */}
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-sm md:text-base font-bold text-mess-ink">
                        {row.student.name}
                      </span>
                      <span className={`px-2 py-0.5 rounded-md text-xs font-bold whitespace-nowrap ${badgeClasses}`}>
                        {badgeLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => openEditModal(row.student.id, row.fee, row.phone)}
                        className="inline-flex items-center gap-1 min-h-[30px] px-2.5 rounded-lg border border-mess-border bg-mess-bg hover:bg-mess-sage text-xs font-semibold text-mess-ink transition-colors cursor-pointer"
                        aria-label={`${t.btnEditStudentBilling}: ${row.student.name}`}
                      >
                        <Pencil className="w-3 h-3 text-mess-green shrink-0" aria-hidden="true" />
                        <span>{t.btnEditStudentBilling}</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-mess-muted tabular-nums">
                      <span>{t.roomLabel(row.student.room)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{row.phone || '—'}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1.5">
                        <span>
                          {t.paymentsFeeLabel}: <strong className="font-mono text-mess-ink">{formatINR(row.fee)}</strong>
                        </span>
                        {row.isCustomFee && (
                          <span className="px-1.5 py-0.5 rounded bg-mess-amber-soft text-mess-amber text-[10px] font-bold">
                            {t.paymentsCustomBadge}
                          </span>
                        )}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {t.paymentsPaidLabel}: <strong className="font-mono text-mess-green">{formatINR(row.paid)}</strong>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {t.paymentsDueLabel}:{' '}
                        <strong className={`font-mono ${row.baaki > 0 ? 'text-mess-red' : 'text-mess-green'}`}>
                          {formatINR(row.baaki)}
                        </strong>
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openPaymentModal(row.student.id, row.baaki)}
                      className="min-h-[42px] px-4 rounded-xl bg-mess-green hover:bg-mess-green-hover text-white text-xs md:text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <IndianRupee className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{t.btnPaymentReceived}</span>
                    </button>

                    {row.baaki > 0 && row.phone && (
                      <a
                        href={buildWhatsAppReminderUrl(
                          row.phone,
                          row.student.name,
                          row.baaki,
                          monthName,
                          managerUpiId
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[42px] px-4 rounded-xl border border-mess-green/35 bg-mess-green-soft hover:bg-mess-sage text-mess-green text-xs md:text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{t.btnRemindWhatsapp}</span>
                      </a>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Record Payment ("Payment mila") Modal */}
      {activePaymentRow && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.paymentModalTitle(activePaymentRow.student.name)}
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/45 backdrop-blur-xs"
          onClick={() => setPaymentModalStudentId(null)}
        >
          <div
            className="w-full md:max-w-md bg-mess-surface rounded-t-3xl md:rounded-2xl border border-mess-border max-h-[88dvh] flex flex-col overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="md:hidden pt-3 pb-1 flex justify-center">
              <div className="w-10 h-1.5 rounded-full bg-mess-border" />
            </div>

            <div className="px-5 py-4 border-b border-mess-border flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-base font-bold text-mess-ink truncate">
                  {t.paymentModalTitle(activePaymentRow.student.name)}
                </h3>
                <p className="text-xs text-mess-muted tabular-nums">
                  {t.paymentsFeeLabel}: {formatINR(activePaymentRow.fee)} · {t.paymentsPaidLabel}: {formatINR(activePaymentRow.paid)} · {t.paymentsDueLabel}: {formatINR(activePaymentRow.baaki)}
                </p>
              </div>
              <button
                type="button"
                aria-label={t.pickerCloseAria}
                onClick={() => setPaymentModalStudentId(null)}
                className="min-w-[44px] min-h-[44px] rounded-xl hover:bg-mess-sage flex items-center justify-center text-mess-ink cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-y-auto p-5 space-y-5">
              <form onSubmit={handleRecordPayment} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="pay-amount-input" className="block text-sm font-semibold text-mess-ink">
                    {t.paymentAmountLabel}
                  </label>
                  <input
                    id="pay-amount-input"
                    type="number"
                    min={1}
                    inputMode="numeric"
                    autoFocus
                    value={payAmountInput}
                    onChange={(e) => {
                      setPayAmountInput(e.target.value);
                      setPayErrorKey(null);
                    }}
                    className="w-full min-h-[48px] px-4 rounded-xl border border-mess-border bg-mess-bg font-mono text-lg font-bold text-mess-ink tabular-nums"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="pay-date-input" className="block text-sm font-semibold text-mess-ink">
                    {t.paymentDateLabel}
                  </label>
                  <input
                    id="pay-date-input"
                    type="date"
                    value={payDateInput}
                    onChange={(e) => {
                      setPayDateInput(e.target.value);
                      setPayErrorKey(null);
                    }}
                    className="w-full min-h-[48px] px-4 rounded-xl border border-mess-border bg-mess-bg font-mono text-sm text-mess-ink"
                  />
                </div>

                {payErrorKey === 'amount' && (
                  <p role="alert" className="text-xs font-medium text-mess-red bg-mess-red-soft border border-mess-red/20 rounded-xl px-3.5 py-2">
                    {t.paymentErrorAmount}
                  </p>
                )}
                {payErrorKey === 'date' && (
                  <p role="alert" className="text-xs font-medium text-mess-red bg-mess-red-soft border border-mess-red/20 rounded-xl px-3.5 py-2">
                    {t.paymentErrorDate}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full min-h-[48px] rounded-xl bg-mess-green hover:bg-mess-green-hover text-white font-bold text-sm cursor-pointer"
                >
                  {t.paymentSaveBtn}
                </button>
              </form>

              {/* Payment History */}
              <div className="border-t border-mess-border pt-4 space-y-2">
                <h4 className="text-xs font-semibold text-mess-muted">{t.paymentHistoryTitle}</h4>
                {activePaymentRow.entries.length === 0 ? (
                  <p className="text-xs text-mess-muted">{t.paymentHistoryEmpty}</p>
                ) : (
                  <ul className="divide-y divide-mess-border border border-mess-border rounded-xl bg-mess-bg">
                    {[...activePaymentRow.entries]
                      .sort((a, b) => b.date.localeCompare(a.date))
                      .map((entry) => (
                        <li key={entry.id} className="px-3.5 py-2.5 flex items-center justify-between text-sm">
                          <div>
                            <span className="font-mono font-bold text-mess-green tabular-nums">
                              {formatINR(entry.amount)}
                            </span>
                            <span className="text-xs text-mess-muted ml-2 font-mono">
                              {entry.date}
                            </span>
                          </div>
                          <button
                            type="button"
                            aria-label={t.paymentDeleteAria}
                            onClick={() => onDeletePayment(activePaymentRow.student.id, entry.id)}
                            className="min-w-[36px] min-h-[36px] rounded-lg hover:bg-mess-red-soft text-mess-muted hover:text-mess-red flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </li>
                      ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Monthly Fee & Phone Modal */}
      {activeEditRow && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.editBillingTitle(activeEditRow.student.name)}
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/45 backdrop-blur-xs"
          onClick={() => setEditStudentId(null)}
        >
          <div
            className="w-full md:max-w-md bg-mess-surface rounded-t-3xl md:rounded-2xl border border-mess-border overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="md:hidden pt-3 pb-1 flex justify-center">
              <div className="w-10 h-1.5 rounded-full bg-mess-border" />
            </div>

            <div className="px-5 py-4 border-b border-mess-border flex items-center justify-between gap-3">
              <h3 className="text-base font-bold text-mess-ink truncate">
                {t.editBillingTitle(activeEditRow.student.name)}
              </h3>
              <button
                type="button"
                aria-label={t.pickerCloseAria}
                onClick={() => setEditStudentId(null)}
                className="min-w-[44px] min-h-[44px] rounded-xl hover:bg-mess-sage flex items-center justify-center text-mess-ink cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveBilling} className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="edit-fee-input" className="block text-sm font-semibold text-mess-ink">
                  {t.editMonthlyFeeLabel}
                </label>
                <input
                  id="edit-fee-input"
                  type="number"
                  min={0}
                  inputMode="numeric"
                  autoFocus
                  value={editFeeInput}
                  onChange={(e) => {
                    setEditFeeInput(e.target.value);
                    setEditErrorKey(null);
                  }}
                  className="w-full min-h-[48px] px-4 rounded-xl border border-mess-border bg-mess-bg font-mono text-lg font-bold text-mess-ink tabular-nums"
                />
                {activeEditRow.isCustomFee && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditFeeInput(String(defaultMonthlyFee));
                      setEditErrorKey(null);
                    }}
                    className="text-xs font-semibold text-mess-green hover:underline cursor-pointer"
                  >
                    {t.paymentsResetToDefaultBtn(formatINR(defaultMonthlyFee))}
                  </button>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="edit-phone-input" className="block text-sm font-semibold text-mess-ink">
                  {t.editPhoneLabel}
                </label>
                <input
                  id="edit-phone-input"
                  type="tel"
                  inputMode="tel"
                  value={editPhoneInput}
                  onChange={(e) => {
                    setEditPhoneInput(e.target.value);
                    setEditErrorKey(null);
                  }}
                  placeholder={t.editPhonePlaceholder}
                  className="w-full min-h-[48px] px-4 rounded-xl border border-mess-border bg-mess-bg font-mono text-base text-mess-ink"
                />
              </div>

              {editErrorKey === 'fee' && (
                <p role="alert" className="text-xs font-medium text-mess-red bg-mess-red-soft border border-mess-red/20 rounded-xl px-3.5 py-2">
                  {t.editFeeError}
                </p>
              )}
              {editErrorKey === 'phone' && (
                <p role="alert" className="text-xs font-medium text-mess-red bg-mess-red-soft border border-mess-red/20 rounded-xl px-3.5 py-2">
                  {t.editPhoneError}
                </p>
              )}

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  className="flex-1 min-h-[48px] rounded-xl bg-mess-green hover:bg-mess-green-hover text-white font-bold text-sm cursor-pointer"
                >
                  {t.editBillingSaveBtn}
                </button>
                <button
                  type="button"
                  onClick={() => setEditStudentId(null)}
                  className="min-h-[48px] px-5 rounded-xl border border-mess-border bg-mess-surface hover:bg-mess-sage text-sm font-semibold text-mess-ink cursor-pointer"
                >
                  {t.cancelBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 6c. Manager Menu Tab (Edit Mon-Sun Breakfast, Lunch, Dinner & Special)
// ============================================================================

function ManagerMenuTab({
  todayDate,
  weeklyMenu,
  onSaveWeeklyMenu,
  t,
}: {
  todayDate: Date;
  weeklyMenu: Record<number, DayMenu>;
  onSaveWeeklyMenu: (nextMenu: Record<number, DayMenu>) => void;
  t: TranslationPack;
}) {
  const todayDayIndex = todayDate.getDay();
  const [selectedDay, setSelectedDay] = useState<number>(todayDayIndex);
  const [draft, setDraft] = useState<Record<number, DayMenu>>(() => {
    const copy: Record<number, DayMenu> = {};
    for (let d = 0; d < 7; d++) {
      copy[d] = { ...(weeklyMenu[d] ?? DEFAULT_WEEKLY_MENU[d]) };
    }
    return copy;
  });
  const [notice, setNotice] = useState<
    | { type: 'saved' }
    | { type: 'copied'; fromDayName: string }
    | null
  >(null);

  // Sync draft when weeklyMenu changes externally (e.g. demo data reset or another tab)
  useEffect(() => {
    const copy: Record<number, DayMenu> = {};
    for (let d = 0; d < 7; d++) {
      copy[d] = { ...(weeklyMenu[d] ?? DEFAULT_WEEKLY_MENU[d]) };
    }
    setDraft(copy);
  }, [weeklyMenu]);

  const activeDayMenu = draft[selectedDay] ?? DEFAULT_WEEKLY_MENU[selectedDay];
  const selectedDayName =
    WEEK_DAYS_MON_TO_SUN.find((d) => d.dayIndex === selectedDay)?.name ?? 'Today';
  const yesterdayIndex = (selectedDay + 6) % 7;
  const yesterdayName =
    WEEK_DAYS_MON_TO_SUN.find((d) => d.dayIndex === yesterdayIndex)?.name ?? 'Yesterday';

  const updateTextField = (
    field: 'breakfast' | 'lunch' | 'dinner' | 'special',
    value: string
  ) => {
    setNotice(null);
    setDraft((prev) => ({
      ...prev,
      [selectedDay]: {
        ...(prev[selectedDay] ?? DEFAULT_WEEKLY_MENU[selectedDay]),
        [field]: value,
      },
    }));
  };

  const updateSpecialToggle = (
    field: 'breakfastSpecial' | 'lunchSpecial' | 'dinnerSpecial',
    checked: boolean
  ) => {
    setNotice(null);
    setDraft((prev) => ({
      ...prev,
      [selectedDay]: {
        ...(prev[selectedDay] ?? DEFAULT_WEEKLY_MENU[selectedDay]),
        [field]: checked,
      },
    }));
  };

  const handleCopyYesterday = () => {
    const prevDay = draft[yesterdayIndex] ?? DEFAULT_WEEKLY_MENU[yesterdayIndex];
    setDraft((prev) => ({
      ...prev,
      [selectedDay]: {
        breakfast: prevDay.breakfast,
        lunch: prevDay.lunch,
        dinner: prevDay.dinner,
        special: prevDay.special,
        breakfastSpecial: Boolean(prevDay.breakfastSpecial),
        lunchSpecial: Boolean(prevDay.lunchSpecial),
        dinnerSpecial: Boolean(prevDay.dinnerSpecial),
      },
    }));
    setNotice({ type: 'copied', fromDayName: yesterdayName });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: Record<number, DayMenu> = {};
    for (let d = 0; d < 7; d++) {
      const entry = draft[d] ?? DEFAULT_WEEKLY_MENU[d];
      cleaned[d] = {
        breakfast: entry.breakfast.trim(),
        lunch: entry.lunch.trim(),
        dinner: entry.dinner.trim(),
        special: entry.special.trim(),
        breakfastSpecial: Boolean(entry.breakfastSpecial),
        lunchSpecial: Boolean(entry.lunchSpecial),
        dinnerSpecial: Boolean(entry.dinnerSpecial),
      };
    }
    onSaveWeeklyMenu(cleaned);
    setNotice({ type: 'saved' });
  };

  const mealSections: Array<{
    key: 'breakfast' | 'lunch' | 'dinner';
    specialKey: 'breakfastSpecial' | 'lunchSpecial' | 'dinnerSpecial';
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    iconColor: string;
  }> = [
    {
      key: 'breakfast',
      specialKey: 'breakfastSpecial',
      label: t.breakfastLabel,
      icon: Coffee,
      iconColor: 'text-mess-amber',
    },
    {
      key: 'lunch',
      specialKey: 'lunchSpecial',
      label: t.lunchLabel,
      icon: Sun,
      iconColor: 'text-mess-green',
    },
    {
      key: 'dinner',
      specialKey: 'dinnerSpecial',
      label: t.dinnerLabel,
      icon: Moon,
      iconColor: 'text-mess-green',
    },
  ];

  return (
    <form onSubmit={handleSave} className="space-y-5">
      {/* PIN-Protected Info + Day Selector Card */}
      <section className="bg-mess-surface border border-mess-border rounded-2xl p-4 md:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-0.5">
            <h2 className="text-base md:text-lg font-bold text-mess-ink">
              {t.menuSelectDayLabel}
            </h2>
            <p className="text-xs text-mess-muted">{t.managerMenuSubtitle}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-mess-muted self-start sm:self-auto">
            <Lock className="w-3.5 h-3.5 text-mess-green shrink-0" aria-hidden="true" />
            <span>{t.menuProtectedNote}</span>
          </span>
        </div>

        {/* Monday to Sunday Day Selector */}
        <div
          role="tablist"
          aria-label={t.menuSelectDayLabel}
          className="flex flex-wrap gap-2"
        >
          {WEEK_DAYS_MON_TO_SUN.map(({ dayIndex, name }) => {
            const isSelected = selectedDay === dayIndex;
            const isToday = dayIndex === todayDayIndex;
            const row = draft[dayIndex] ?? DEFAULT_WEEKLY_MENU[dayIndex];
            const hasSpecial = Boolean(
              row.breakfastSpecial || row.lunchSpecial || row.dinnerSpecial || row.special.trim()
            );
            return (
              <button
                key={dayIndex}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  setSelectedDay(dayIndex);
                  setNotice(null);
                }}
                className={`min-h-[44px] px-3.5 rounded-xl border text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-mess-green border-mess-green text-white shadow-xs'
                    : 'bg-mess-bg border-mess-border text-mess-ink hover:bg-mess-sage'
                }`}
              >
                <span>{name}</span>
                {isToday && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold leading-none ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-mess-green-soft text-mess-green'
                    }`}
                  >
                    {t.todayWord}
                  </span>
                )}
                {hasSpecial && (
                  <Star
                    className={`w-3.5 h-3.5 fill-current shrink-0 ${
                      isSelected ? 'text-amber-200' : 'text-mess-amber'
                    }`}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Selected Day Header + Copy Yesterday's Menu */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h3 className="text-xl font-bold text-mess-ink">{selectedDayName}</h3>
          {selectedDay === todayDayIndex && (
            <span className="px-2.5 py-0.5 rounded-md bg-mess-green text-white text-xs font-bold">
              {t.todayWord}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleCopyYesterday}
          className="self-start sm:self-auto min-h-[46px] px-4 rounded-xl border border-mess-border bg-mess-surface hover:bg-mess-sage text-sm font-semibold text-mess-ink inline-flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors"
        >
          <Copy className="w-4 h-4 text-mess-green shrink-0" aria-hidden="true" />
          <span>
            {t.menuCopyYesterdayBtn} ({yesterdayName})
          </span>
        </button>
      </div>

      {/* Live Notice Banner */}
      {notice && (
        <div
          role="status"
          aria-live="polite"
          className={`rounded-xl border px-4 py-3 text-sm font-semibold flex items-center gap-2 ${
            notice.type === 'saved'
              ? 'bg-mess-green-soft border-mess-green/30 text-mess-green'
              : 'bg-mess-amber-soft border-mess-amber/30 text-mess-amber'
          }`}
        >
          {notice.type === 'saved' ? (
            <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span>
            {notice.type === 'saved'
              ? t.menuSavedMsg
              : t.menuCopiedYesterdayMsg(notice.fromDayName)}
          </span>
        </div>
      )}

      {/* Three Meal Sections: Breakfast, Lunch, Dinner */}
      <div className="space-y-4">
        {mealSections.map(({ key, specialKey, label, icon: MealIcon, iconColor }) => {
          const isChecked = Boolean(activeDayMenu[specialKey]);
          const inputId = `edit-menu-${selectedDay}-${key}`;
          const checkboxId = `edit-special-${selectedDay}-${key}`;
          return (
            <section
              key={key}
              className={`rounded-2xl border p-4 md:p-5 space-y-3.5 transition-colors ${
                isChecked
                  ? 'bg-mess-amber-soft/35 border-mess-amber/40'
                  : 'bg-mess-surface border-mess-border'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor={inputId}
                  className="flex items-center gap-2 text-base font-bold text-mess-ink"
                >
                  <MealIcon className={`w-5 h-5 shrink-0 ${iconColor}`} aria-hidden="true" />
                  <span>{label}</span>
                </label>

                {isChecked && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-mess-amber-soft text-mess-amber text-xs font-bold">
                    <Star className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
                    <span>{t.specialBadgePrefix}</span>
                  </span>
                )}
              </div>

              <input
                id={inputId}
                type="text"
                value={activeDayMenu[key]}
                onChange={(e) => updateTextField(key, e.target.value)}
                placeholder={t.menuCommaPlaceholder}
                className="w-full min-h-[50px] px-4 rounded-xl border border-mess-border bg-mess-bg text-sm md:text-base font-medium text-mess-ink placeholder:text-mess-muted/80"
              />

              <label
                htmlFor={checkboxId}
                className="inline-flex items-center gap-2.5 min-h-[44px] px-3.5 rounded-xl border border-mess-border bg-mess-bg hover:bg-mess-sage cursor-pointer select-none transition-colors"
              >
                <input
                  id={checkboxId}
                  type="checkbox"
                  checked={isChecked}
                  onChange={(e) => updateSpecialToggle(specialKey, e.target.checked)}
                  className="w-5 h-5 rounded accent-amber-600 cursor-pointer shrink-0"
                />
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-mess-ink">
                  <span>{t.specialItemCheckboxLabel}</span>
                  <Star
                    className={`w-4 h-4 shrink-0 ${
                      isChecked
                        ? 'text-mess-amber fill-mess-amber'
                        : 'text-mess-muted'
                    }`}
                    aria-hidden="true"
                  />
                </span>
              </label>
            </section>
          );
        })}

        {/* Optional Day Special Name Note */}
        <section className="rounded-2xl border border-mess-border bg-mess-surface p-4 md:p-5 space-y-2.5">
          <label
            htmlFor={`edit-special-note-${selectedDay}`}
            className="flex items-center gap-2 text-sm font-bold text-mess-ink"
          >
            <Star className="w-4 h-4 text-mess-amber fill-mess-amber shrink-0" aria-hidden="true" />
            <span>
              {t.specialTodayHeading} ({selectedDayName})
            </span>
          </label>
          <input
            id={`edit-special-note-${selectedDay}`}
            type="text"
            value={activeDayMenu.special}
            onChange={(e) => updateTextField('special', e.target.value)}
            placeholder={t.specialTodayPlaceholder}
            className="w-full min-h-[48px] px-4 rounded-xl border border-mess-border bg-mess-bg text-sm font-medium text-mess-ink placeholder:text-mess-muted/80"
          />
          <p className="text-xs text-mess-muted">{t.specialTodayHelper}</p>
        </section>
      </div>

      {/* Big Save Button */}
      <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="submit"
          className="w-full sm:w-auto min-h-[56px] px-10 rounded-2xl bg-mess-green hover:bg-mess-green-hover active:scale-[0.98] text-white text-base font-bold flex items-center justify-center gap-2.5 shadow-sm transition-all cursor-pointer"
        >
          <Check className="w-5 h-5 stroke-[2.5] shrink-0" aria-hidden="true" />
          <span>{t.menuSaveBtn}</span>
        </button>

        {notice?.type === 'saved' && (
          <p
            role="status"
            aria-live="polite"
            className="text-sm font-semibold text-mess-green flex items-center gap-1.5"
          >
            <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.menuSavedMsg}</span>
          </p>
        )}
      </div>
    </form>
  );
}

// ============================================================================
// 6b. Food Feedback Components (Student Card & Anonymous Manager Tab)
// ============================================================================

function StudentFeedbackCard({
  meal,
  now,
  studentId,
  savedEntry,
  onSaveFeedback,
  t,
}: {
  meal: MealType;
  now: Date;
  studentId: string;
  savedEntry?: MealFeedbackEntry;
  onSaveFeedback: (entry: MealFeedbackEntry) => void;
  t: TranslationPack;
}) {
  const isOpen = isFeedbackOpen(meal, now);
  const mealLabel = getMealLabel(meal, t);
  const openTimeLabel = formatFeedbackOpenTime(meal);

  const [draftRating, setDraftRating] = useState<FeedbackRating | null>(
    savedEntry?.rating ?? null
  );
  const [draftReasons, setDraftReasons] = useState<FeedbackReasonKey[]>(
    savedEntry?.reasons ?? []
  );
  const [draftNote, setDraftNote] = useState<string>(savedEntry?.note ?? '');
  const [justSaved, setJustSaved] = useState<FeedbackRating | null>(null);

  useEffect(() => {
    setDraftRating(savedEntry?.rating ?? null);
    setDraftReasons(savedEntry?.reasons ?? []);
    setDraftNote(savedEntry?.note ?? '');
    setJustSaved(null);
  }, [studentId, meal, savedEntry?.updatedAt]);

  const handleThumbUp = () => {
    if (!isOpen) return;
    setDraftRating('up');
    setDraftReasons([]);
    setDraftNote('');
    onSaveFeedback({
      rating: 'up',
      reasons: [],
      note: '',
      updatedAt: new Date().toISOString(),
    });
    setJustSaved('up');
  };

  const handleThumbDownSelect = () => {
    if (!isOpen) return;
    setDraftRating('down');
    setJustSaved(null);
  };

  const toggleReason = (reason: FeedbackReasonKey) => {
    setDraftReasons((prev) =>
      prev.includes(reason) ? prev.filter((r) => r !== reason) : [...prev, reason]
    );
    setJustSaved(null);
  };

  const handleSaveDown = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOpen) return;
    onSaveFeedback({
      rating: 'down',
      reasons: draftReasons,
      note: draftNote.trim().slice(0, 120),
      updatedAt: new Date().toISOString(),
    });
    setJustSaved('down');
  };

  return (
    <section className="bg-mess-surface border border-mess-border rounded-2xl p-5 md:p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base md:text-lg font-bold text-mess-ink">
              {t.feedbackCardTitle}
            </h2>
            <span className="px-2 py-0.5 rounded-md bg-mess-sage text-mess-muted text-[11px] font-semibold">
              {t.feedbackAnonymousBadge}
            </span>
          </div>
          <p className="text-xs md:text-sm text-mess-muted">
            {t.feedbackCardSub(mealLabel)}
          </p>
        </div>
        {savedEntry && isOpen && (
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold shrink-0 ${
              savedEntry.rating === 'up'
                ? 'bg-mess-green-soft text-mess-green'
                : 'bg-mess-red-soft text-mess-red'
            }`}
          >
            {savedEntry.rating === 'up' ? (
              <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <ThumbsDown className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>
              {t.feedbackYourSavedLabel}:{' '}
              {savedEntry.rating === 'up' ? t.feedbackBtnUp : t.feedbackBtnDown}
            </span>
          </span>
        )}
      </div>

      {!isOpen ? (
        <div className="flex items-center gap-2.5 rounded-xl bg-mess-bg border border-mess-border px-4 py-3 text-sm text-mess-muted">
          <Clock className="w-4 h-4 shrink-0 text-mess-amber" aria-hidden="true" />
          <span>{t.feedbackOpenAtHint(mealLabel, openTimeLabel)}</span>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Two big Thumbs Up / Thumbs Down buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleThumbUp}
              aria-pressed={draftRating === 'up'}
              className={`min-h-[72px] px-4 py-3 rounded-2xl border-2 flex items-center justify-center gap-2.5 text-base md:text-lg font-bold transition-all active:scale-[0.98] cursor-pointer ${
                draftRating === 'up'
                  ? 'bg-mess-green border-mess-green text-white shadow-sm'
                  : 'bg-mess-green-soft border-mess-green/25 text-mess-green hover:border-mess-green'
              }`}
            >
              <span aria-hidden="true" className="text-xl leading-none">
                👍
              </span>
              <span className="whitespace-nowrap">{t.feedbackBtnUp}</span>
            </button>

            <button
              type="button"
              onClick={handleThumbDownSelect}
              aria-pressed={draftRating === 'down'}
              className={`min-h-[72px] px-4 py-3 rounded-2xl border-2 flex items-center justify-center gap-2.5 text-base md:text-lg font-bold transition-all active:scale-[0.98] cursor-pointer ${
                draftRating === 'down'
                  ? 'bg-mess-red border-mess-red text-white shadow-sm'
                  : 'bg-mess-red-soft border-mess-red/25 text-mess-red hover:border-mess-red'
              }`}
            >
              <span aria-hidden="true" className="text-xl leading-none">
                👎
              </span>
              <span className="whitespace-nowrap">{t.feedbackBtnDown}</span>
            </button>
          </div>

          {/* Quick reason chips + optional short note when thumbs down is selected */}
          {draftRating === 'down' && (
            <form
              onSubmit={handleSaveDown}
              className="rounded-xl bg-mess-bg border border-mess-border p-4 space-y-4"
            >
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-mess-ink">
                  {t.feedbackReasonsLabel}
                </p>
                <div className="flex flex-wrap gap-2">
                  {FEEDBACK_REASONS.map((reason) => {
                    const selected = draftReasons.includes(reason);
                    return (
                      <button
                        key={reason}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleReason(reason)}
                        className={`min-h-[40px] px-3.5 rounded-xl border text-xs md:text-sm font-semibold transition-all cursor-pointer ${
                          selected
                            ? 'bg-mess-red border-mess-red text-white shadow-xs'
                            : 'bg-mess-surface border-mess-border text-mess-ink hover:border-mess-red/50'
                        }`}
                      >
                        {getFeedbackReasonLabel(reason, t)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="student-feedback-note"
                    className="text-xs font-semibold text-mess-ink"
                  >
                    {t.feedbackNoteLabel}
                  </label>
                  <span className="text-[11px] font-mono text-mess-muted tabular-nums">
                    {draftNote.length}/120
                  </span>
                </div>
                <input
                  id="student-feedback-note"
                  type="text"
                  maxLength={120}
                  value={draftNote}
                  onChange={(e) => {
                    setDraftNote(e.target.value);
                    setJustSaved(null);
                  }}
                  placeholder={t.feedbackNotePlaceholder}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-mess-surface border border-mess-border text-sm text-mess-ink placeholder:text-mess-muted/70 focus:outline-none focus:ring-2 focus:ring-mess-green/35 focus:border-mess-green"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="submit"
                  className="min-h-[46px] px-5 rounded-xl bg-mess-green hover:bg-mess-green-hover text-white text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t.feedbackSaveBtn}</span>
                </button>
                <span className="text-xs text-mess-muted">{t.feedbackChangeHint}</span>
              </div>
            </form>
          )}

          {/* Confirmation message */}
          {justSaved && (
            <div
              aria-live="polite"
              className={`rounded-xl px-4 py-3 text-sm font-medium border flex items-center gap-2 ${
                justSaved === 'up'
                  ? 'bg-mess-green-soft border-mess-green/25 text-mess-green'
                  : 'bg-mess-red-soft border-mess-red/25 text-mess-red'
              }`}
            >
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {justSaved === 'up' ? t.feedbackSavedUpMsg : t.feedbackSavedDownMsg}
              </span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function ManagerFeedbackTab({
  todayKey,
  feedback,
  weeklyMenu,
  t,
}: {
  todayKey: string;
  feedback: Record<string, DailyFeedback>;
  weeklyMenu: Record<number, DayMenu>;
  t: TranslationPack;
}) {
  // Strictly anonymous aggregation: never reads or exposes studentId, name, room, or phone.
  const analytics = useMemo(() => {
    const todayDay = feedback[todayKey] ?? createEmptyDailyFeedback();
    const todayByMeal: Record<
      MealType,
      { up: number; down: number; total: number; pct: number | null }
    > = {
      breakfast: { up: 0, down: 0, total: 0, pct: null },
      lunch: { up: 0, down: 0, total: 0, pct: null },
      dinner: { up: 0, down: 0, total: 0, pct: null },
    };
    let todayUp = 0;
    let todayDown = 0;

    MEAL_ORDER.forEach((meal) => {
      const entries = Object.values(todayDay[meal] ?? {});
      let up = 0;
      let down = 0;
      entries.forEach((entry) => {
        if (entry.rating === 'up') up += 1;
        else if (entry.rating === 'down') down += 1;
      });
      const total = up + down;
      todayByMeal[meal] = {
        up,
        down,
        total,
        pct: total > 0 ? Math.round((up / total) * 100) : null,
      };
      todayUp += up;
      todayDown += down;
    });

    const todayTotal = todayUp + todayDown;
    const todaySatisfactionPct =
      todayTotal > 0 ? Math.round((todayUp / todayTotal) * 100) : null;

    const reasonCounts: Record<FeedbackReasonKey, number> = {
      salty: 0,
      cold: 0,
      less_qty: 0,
      not_tasty: 0,
    };

    const itemStats = new Map<string, { label: string; up: number; down: number }>();
    const recentNotes: Array<{ dateLabel: string; meal: MealType; note: string }> = [];
    const trendDays: Array<{
      key: string;
      weekday: string;
      label: string;
      isToday: boolean;
      up: number;
      down: number;
      total: number;
      pct: number | null;
    }> = [];

    for (let d = 6; d >= 0; d--) {
      const date = getDateDaysAgo(d);
      const key = toDateKey(date);
      const dayEntry = feedback[key] ?? createEmptyDailyFeedback();
      const dayMenu = weeklyMenu[date.getDay()] ?? DEFAULT_WEEKLY_MENU[date.getDay()];

      let dayUp = 0;
      let dayDown = 0;

      MEAL_ORDER.forEach((meal) => {
        const entries = Object.values(dayEntry[meal] ?? {});
        let mealUp = 0;
        let mealDown = 0;

        entries.forEach((entry) => {
          if (entry.rating === 'up') {
            mealUp += 1;
          } else if (entry.rating === 'down') {
            mealDown += 1;
            (entry.reasons ?? []).forEach((r) => {
              if (r in reasonCounts) {
                reasonCounts[r] += 1;
              }
            });
            const trimmedNote = (entry.note ?? '').trim();
            if (trimmedNote) {
              recentNotes.push({
                dateLabel: d === 0 ? t.todayWord : formatShortDate(date),
                meal,
                note: trimmedNote,
              });
            }
          }
        });

        dayUp += mealUp;
        dayDown += mealDown;

        // Match meal ratings against comma-separated menu items for that day & meal
        if (mealUp + mealDown > 0) {
          const items = (dayMenu[meal] ?? '')
            .split(',')
            .map((part) => part.trim())
            .filter(Boolean);
          items.forEach((rawItem) => {
            const norm = rawItem.toLowerCase();
            const existing = itemStats.get(norm) ?? {
              label: rawItem,
              up: 0,
              down: 0,
            };
            existing.up += mealUp;
            existing.down += mealDown;
            itemStats.set(norm, existing);
          });
        }
      });

      const dayTotal = dayUp + dayDown;
      trendDays.push({
        key,
        weekday: formatWeekday(date),
        label: formatShortDate(date),
        isToday: d === 0,
        up: dayUp,
        down: dayDown,
        total: dayTotal,
        pct: dayTotal > 0 ? Math.round((dayUp / dayTotal) * 100) : null,
      });
    }

    const totalComplaints = Object.values(reasonCounts).reduce((a, b) => a + b, 0);
    const rankedReasons = FEEDBACK_REASONS.map((key) => ({
      key,
      count: reasonCounts[key],
      share: totalComplaints > 0 ? Math.round((reasonCounts[key] / totalComplaints) * 100) : 0,
    })).sort((a, b) => b.count - a.count);

    const itemsToImprove = Array.from(itemStats.values())
      .filter((item) => item.down > 0)
      .sort((a, b) => {
        if (b.down !== a.down) return b.down - a.down;
        const rateA = a.down / (a.up + a.down);
        const rateB = b.down / (b.up + b.down);
        return rateB - rateA;
      })
      .slice(0, 6);

    const weekUp = trendDays.reduce((s, d) => s + d.up, 0);
    const weekDown = trendDays.reduce((s, d) => s + d.down, 0);
    const weekTotal = weekUp + weekDown;
    const weekPct = weekTotal > 0 ? Math.round((weekUp / weekTotal) * 100) : null;

    return {
      todayByMeal,
      todayUp,
      todayDown,
      todayTotal,
      todaySatisfactionPct,
      weekUp,
      weekDown,
      weekTotal,
      weekPct,
      trendDays,
      rankedReasons,
      totalComplaints,
      itemsToImprove,
      recentNotes: recentNotes.reverse().slice(0, 8),
    };
  }, [feedback, todayKey, weeklyMenu, t.todayWord]);

  return (
    <div className="space-y-6">
      {/* Anonymity guarantee notice */}
      <div className="flex items-start gap-2.5 rounded-2xl bg-mess-green-soft/75 border border-mess-green/20 px-4 py-3 text-xs md:text-sm text-mess-ink">
        <ShieldCheck className="w-4 h-4 text-mess-green shrink-0 mt-0.5" aria-hidden="true" />
        <p>{t.feedbackMgrAnonBanner}</p>
      </div>

      {/* Top KPI summary row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <div className="bg-mess-surface border border-mess-border rounded-2xl p-4 md:p-5 space-y-1">
          <p className="text-xs font-medium text-mess-muted">{t.feedbackOverallToday}</p>
          <p className="text-2xl md:text-3xl font-mono font-bold text-mess-green tabular-nums">
            {analytics.todaySatisfactionPct !== null ? `${analytics.todaySatisfactionPct}%` : '—'}
          </p>
          <p className="text-[11px] text-mess-muted tabular-nums">
            {analytics.todayTotal > 0
              ? t.feedbackTotalRatings(analytics.todayTotal)
              : t.feedbackNoRatingsYet}
          </p>
        </div>

        <div className="bg-mess-surface border border-mess-border rounded-2xl p-4 md:p-5 space-y-1">
          <p className="text-xs font-medium text-mess-muted">{t.feedbackLast7DaysLabel}</p>
          <p className="text-2xl md:text-3xl font-mono font-bold text-mess-ink tabular-nums">
            {analytics.weekPct !== null ? `${analytics.weekPct}%` : '—'}
          </p>
          <p className="text-[11px] text-mess-muted tabular-nums">
            {t.feedbackTotalRatings(analytics.weekTotal)}
          </p>
        </div>

        <div className="bg-mess-surface border border-mess-border rounded-2xl p-4 md:p-5 space-y-1">
          <p className="text-xs font-medium text-mess-muted">👍 {t.feedbackBtnUp}</p>
          <p className="text-2xl md:text-3xl font-mono font-bold text-mess-green tabular-nums">
            {analytics.todayUp}
          </p>
          <p className="text-[11px] text-mess-muted tabular-nums">
            {t.feedbackLast7DaysLabel}: {analytics.weekUp}
          </p>
        </div>

        <div className="bg-mess-surface border border-mess-border rounded-2xl p-4 md:p-5 space-y-1">
          <p className="text-xs font-medium text-mess-muted">👎 {t.feedbackBtnDown}</p>
          <p className="text-2xl md:text-3xl font-mono font-bold text-mess-red tabular-nums">
            {analytics.todayDown}
          </p>
          <p className="text-[11px] text-mess-muted tabular-nums">
            {t.feedbackLast7DaysLabel}: {analytics.weekDown}
          </p>
        </div>
      </section>

      {/* Today's feedback breakdown per meal */}
      <section className="space-y-2.5">
        <h2 className="text-sm font-bold text-mess-ink">{t.feedbackTodayHeading}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {MEAL_ORDER.map((m) => {
            const stat = analytics.todayByMeal[m];
            const MealIcon = m === 'breakfast' ? Coffee : m === 'lunch' ? Sun : Moon;
            return (
              <div
                key={m}
                className="bg-mess-surface border border-mess-border rounded-2xl p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MealIcon className="w-4 h-4 text-mess-green shrink-0" aria-hidden="true" />
                    <span className="text-sm font-bold text-mess-ink">
                      {getMealLabel(m, t)}
                    </span>
                  </div>
                  <span
                    className={`font-mono text-sm font-bold tabular-nums ${
                      stat.pct === null
                        ? 'text-mess-muted'
                        : stat.pct >= 75
                        ? 'text-mess-green'
                        : stat.pct >= 50
                        ? 'text-mess-amber'
                        : 'text-mess-red'
                    }`}
                  >
                    {stat.pct !== null ? `${stat.pct}%` : '—'}
                  </span>
                </div>

                <div className="h-2.5 rounded-full bg-mess-sage overflow-hidden flex" aria-hidden="true">
                  {stat.total > 0 && (
                    <>
                      <div
                        className="bg-mess-green h-full transition-all duration-300"
                        style={{ width: `${(stat.up / stat.total) * 100}%` }}
                      />
                      <div
                        className="bg-mess-red/85 h-full transition-all duration-300"
                        style={{ width: `${(stat.down / stat.total) * 100}%` }}
                      />
                    </>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs tabular-nums">
                  <span className="font-semibold text-mess-green">
                    👍 {stat.up}
                  </span>
                  <span className="font-semibold text-mess-red">
                    👎 {stat.down}
                  </span>
                  <span className="text-mess-muted">
                    {stat.total > 0 ? t.feedbackTotalRatings(stat.total) : t.feedbackNoRatingsYet}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7-Day Satisfaction Trend Chart */}
      <section className="bg-mess-surface border border-mess-border rounded-2xl p-5 md:p-6 space-y-5">
        <div className="space-y-1">
          <h2 className="text-base md:text-lg font-bold text-mess-ink">
            {t.feedbackTrendTitle}
          </h2>
          <p className="text-xs md:text-sm text-mess-muted">{t.feedbackTrendSub}</p>
        </div>

        <div className="grid grid-cols-7 gap-2 md:gap-4 items-end h-44 pt-4">
          {analytics.trendDays.map((day) => {
            const barHeight = day.pct !== null ? Math.max(8, day.pct) : 0;
            const barColor =
              day.pct === null
                ? 'bg-mess-sage'
                : day.pct >= 75
                ? 'bg-mess-green'
                : day.pct >= 55
                ? 'bg-mess-amber'
                : 'bg-mess-red';
            return (
              <div key={day.key} className="flex flex-col items-center h-full justify-end gap-2 min-w-0">
                <span className="text-[11px] font-mono font-bold text-mess-ink tabular-nums">
                  {day.pct !== null ? `${day.pct}%` : '—'}
                </span>
                <div className="w-full max-w-[44px] h-28 rounded-t-lg bg-mess-sage/70 flex items-end overflow-hidden border border-mess-border/60">
                  {day.pct !== null && (
                    <div
                      className={`w-full rounded-t-md transition-all duration-300 ${barColor}`}
                      style={{ height: `${barHeight}%` }}
                      title={`${day.label}: ${day.pct}% (${day.up} 👍 / ${day.down} 👎)`}
                    />
                  )}
                </div>
                <div className="text-center leading-tight">
                  <div
                    className={`text-[11px] font-bold ${
                      day.isToday ? 'text-mess-green' : 'text-mess-ink'
                    }`}
                  >
                    {day.isToday ? t.todayWord : day.weekday}
                  </div>
                  <div className="text-[10px] text-mess-muted hidden sm:block">
                    {day.up}👍/{day.down}👎
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Two-column: Top Complaint Reasons + Items to Improve */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Top complaint reasons */}
        <section className="bg-mess-surface border border-mess-border rounded-2xl p-5 md:p-6 space-y-4">
          <h2 className="text-base font-bold text-mess-ink">
            {t.feedbackTopReasonsTitle}
          </h2>

          {analytics.totalComplaints === 0 ? (
            <p className="text-sm text-mess-green bg-mess-green-soft rounded-xl px-4 py-3 font-medium">
              {t.feedbackNoComplaintsMsg}
            </p>
          ) : (
            <div className="space-y-3">
              {analytics.rankedReasons.map(({ key, count, share }) => (
                <div key={key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs md:text-sm">
                    <span className="font-semibold text-mess-ink">
                      {getFeedbackReasonLabel(key, t)}
                    </span>
                    <span className="font-mono text-mess-muted tabular-nums">
                      {count} ({share}%)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-mess-sage overflow-hidden" aria-hidden="true">
                    <div
                      className="h-full rounded-full bg-mess-red transition-all duration-300"
                      style={{ width: `${share}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Items to improve ("Is menu ko sudharna hai") */}
        <section className="bg-mess-surface border border-mess-border rounded-2xl p-5 md:p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-mess-ink">
              {t.feedbackImproveTitle}
            </h2>
            <p className="text-xs text-mess-muted">{t.feedbackImproveSub}</p>
          </div>

          {analytics.itemsToImprove.length === 0 ? (
            <p className="text-sm text-mess-green bg-mess-green-soft rounded-xl px-4 py-3 font-medium">
              {t.feedbackImproveEmpty}
            </p>
          ) : (
            <div className="divide-y divide-mess-border border-t border-b border-mess-border">
              {analytics.itemsToImprove.map((item, idx) => {
                const total = item.up + item.down;
                const downPct = total > 0 ? Math.round((item.down / total) * 100) : 0;
                return (
                  <div
                    key={item.label}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-6 h-6 rounded-md bg-mess-red-soft text-mess-red text-xs font-mono font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="text-sm font-semibold text-mess-ink truncate">
                        {item.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-mono text-mess-muted tabular-nums">
                        {t.feedbackImproveCount(item.down, item.up)}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-mess-red-soft text-mess-red text-[11px] font-mono font-bold tabular-nums">
                        {downPct}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Anonymous short notes from the last 7 days */}
      <section className="bg-mess-surface border border-mess-border rounded-2xl p-5 md:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-mess-ink">{t.feedbackNotesTitle}</h2>
          <span className="px-2 py-0.5 rounded-md bg-mess-sage text-mess-muted text-[11px] font-semibold">
            {t.feedbackAnonymousBadge}
          </span>
        </div>

        {analytics.recentNotes.length === 0 ? (
          <p className="text-sm text-mess-muted">{t.feedbackNoNotesMsg}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {analytics.recentNotes.map((item, idx) => (
              <div
                key={`${item.dateLabel}-${item.meal}-${idx}`}
                className="rounded-xl bg-mess-bg border border-mess-border p-3.5 space-y-1.5"
              >
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-mess-muted">
                  <span>{item.dateLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{getMealLabel(item.meal, t)}</span>
                </div>
                <p className="text-sm text-mess-ink leading-snug">{item.note}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

// ============================================================================
// 7. Page 3 — 7-Day Waste Report Page
// ============================================================================

interface DayReportRow {
  key: string;
  date: Date;
  label: string;
  weekday: string;
  isToday: boolean;
  cooked: number;
  leftover: number;
  eaten: number;
  saved: number;
  wastePct: number;
  loggedMeals: number;
}

function WasteReportPage({
  logs,
  onResetDemo,
  onGoToManager,
  t,
}: {
  logs: Record<string, DailyLogs>;
  onResetDemo: () => void;
  onGoToManager: () => void;
  t: TranslationPack;
}) {
  const [filter, setFilter] = useState<ReportFilter>('total');
  const [selectedDayKey, setSelectedDayKey] = useState<string | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  const rows: DayReportRow[] = useMemo(() => {
    const list: DayReportRow[] = [];
    for (let daysAgo = 6; daysAgo >= 0; daysAgo--) {
      const date = getDateDaysAgo(daysAgo);
      const key = toDateKey(date);
      const dayLog = logs[key] ?? {};

      const mealsToCount: MealType[] =
        filter === 'total' ? MEAL_ORDER : [filter];

      let cooked = 0;
      let leftover = 0;
      let loggedMeals = 0;

      for (const m of mealsToCount) {
        const entry = dayLog[m];
        if (entry) {
          cooked += entry.cooked;
          leftover += entry.leftover;
          loggedMeals += 1;
        }
      }

      const baseline = loggedMeals * TOTAL_STUDENTS;
      const saved = loggedMeals > 0 ? Math.max(0, baseline - cooked) : 0;
      const eaten = Math.max(0, cooked - leftover);
      const wastePct = cooked > 0 ? (leftover / cooked) * 100 : 0;

      list.push({
        key,
        date,
        label: daysAgo === 0 ? t.todayWord : formatShortDate(date),
        weekday: daysAgo === 0 ? t.todaySubLabel : formatWeekday(date),
        isToday: daysAgo === 0,
        cooked,
        leftover,
        eaten,
        saved,
        wastePct,
        loggedMeals,
      });
    }
    return list;
  }, [logs, filter, t]);

  const totals = useMemo(() => {
    let cooked = 0;
    let leftover = 0;
    let saved = 0;
    let loggedMeals = 0;

    for (const r of rows) {
      cooked += r.cooked;
      leftover += r.leftover;
      saved += r.saved;
      loggedMeals += r.loggedMeals;
    }

    const eaten = Math.max(0, cooked - leftover);
    const avgWastePct = cooked > 0 ? (leftover / cooked) * 100 : 0;
    return { cooked, leftover, eaten, saved, loggedMeals, avgWastePct };
  }, [rows]);

  const chartMax = useMemo(() => {
    const highest = Math.max(10, ...rows.map((r) => r.cooked));
    // Round up nicely to nearest multiple of 10
    return Math.ceil(highest / 10) * 10;
  }, [rows]);

  const activeRow =
    rows.find((r) => r.key === selectedDayKey) ??
    rows[rows.length - 1];

  return (
    <div className="space-y-6">
      {/* Header + Filter */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-mess-muted">
            {t.reportRangeText(formatShortDate(rows[0].date), formatShortDate(rows[rows.length - 1].date))}
          </p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-mess-ink">
            {t.reportTitle}
          </h1>
        </div>

        <div
          role="tablist"
          aria-label={t.reportFilterAria}
          className="flex items-center gap-1 p-1 rounded-xl bg-mess-sage border border-mess-border self-start max-w-full overflow-x-auto"
        >
          {(
            [
              { id: 'total', label: t.reportTabTotal },
              { id: 'breakfast', label: t.reportTabBreakfast },
              { id: 'lunch', label: t.reportTabLunch },
              { id: 'dinner', label: t.reportTabDinner },
            ] as Array<{ id: ReportFilter; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              onClick={() => setFilter(tab.id)}
              className={`min-h-[40px] px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                filter === tab.id
                  ? 'bg-mess-surface text-mess-green shadow-xs border border-mess-border'
                  : 'text-mess-muted hover:text-mess-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-mess-green text-white rounded-2xl p-5 md:p-6 space-y-1">
          <p className="text-sm font-medium text-white/85">{t.kpiSavedTitle}</p>
          <p className="font-mono text-4xl md:text-5xl font-bold tracking-tight tabular-nums">
            {totals.saved}
          </p>
          <p className="text-xs text-white/80">
            {t.kpiSavedSub(totals.loggedMeals)}
          </p>
        </div>

        <div className="bg-mess-surface border border-mess-border rounded-2xl p-5 md:p-6 space-y-1">
          <p className="text-sm font-medium text-mess-muted">{t.kpiCookedTitle}</p>
          <p className="font-mono text-4xl font-bold text-mess-ink tabular-nums">
            {totals.cooked}
          </p>
          <p className="text-xs text-mess-muted tabular-nums">
            {t.kpiCookedSub(totals.eaten)}
          </p>
        </div>

        <div className="bg-mess-surface border border-mess-border rounded-2xl p-5 md:p-6 space-y-1">
          <p className="text-sm font-medium text-mess-muted">{t.kpiLeftoverTitle}</p>
          <p className="font-mono text-4xl font-bold text-mess-red tabular-nums">
            {totals.leftover}
          </p>
          <p className="text-xs text-mess-muted tabular-nums">
            {t.kpiLeftoverSub(totals.avgWastePct.toFixed(1))}
          </p>
        </div>
      </section>

      {/* Meal-wise Cooked vs Leftover Breakdown (Breakfast / Lunch / Dinner) */}
      <section className="bg-mess-surface border border-mess-border rounded-2xl p-5 space-y-4">
        <div>
          <h2 className="text-base font-bold text-mess-ink">{t.mealBreakdownTitle}</h2>
          <p className="text-xs text-mess-muted">{t.mealBreakdownSubtitle}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {MEAL_ORDER.map((m) => {
            let mCooked = 0;
            let mLeftover = 0;
            let mCount = 0;
            for (let daysAgo = 6; daysAgo >= 0; daysAgo--) {
              const entry = logs[toDateKey(getDateDaysAgo(daysAgo))]?.[m];
              if (entry) {
                mCooked += entry.cooked;
                mLeftover += entry.leftover;
                mCount += 1;
              }
            }
            const mWastePct = mCooked > 0 ? (mLeftover / mCooked) * 100 : 0;
            const MealIcon = m === 'breakfast' ? Coffee : m === 'lunch' ? Sun : Moon;
            const isActiveFilter = filter === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => setFilter(isActiveFilter ? 'total' : m)}
                className={`text-left rounded-xl border p-4 space-y-2.5 transition-all cursor-pointer ${
                  isActiveFilter
                    ? 'bg-mess-green-soft/60 border-mess-green'
                    : 'bg-mess-bg border-mess-border hover:bg-mess-sage/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-1.5 text-sm font-bold ${isActiveFilter ? 'text-mess-green' : 'text-mess-ink'}`}>
                    <MealIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{getMealLabel(m, t)}</span>
                  </span>
                  <span className="text-[11px] font-mono font-semibold text-mess-muted tabular-nums">
                    {mCount}/7d
                  </span>
                </div>
                {mCount > 0 ? (
                  <>
                    <div className="flex items-baseline justify-between gap-2 text-xs tabular-nums">
                      <span className="text-mess-muted">
                        {t.readoutCooked}{' '}
                        <strong className="font-mono text-sm text-mess-green">{mCooked}</strong>
                      </span>
                      <span className="text-mess-muted">
                        {t.readoutLeftover}{' '}
                        <strong className="font-mono text-sm text-mess-red">{mLeftover}</strong>
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-mess-sage overflow-hidden flex" aria-hidden="true">
                      <div
                        className="bg-mess-green h-full"
                        style={{ width: `${mCooked > 0 ? Math.max(0, 100 - mWastePct) : 0}%` }}
                      />
                      <div
                        className="bg-mess-red h-full"
                        style={{ width: `${mCooked > 0 ? mWastePct : 0}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-mess-muted font-mono tabular-nums">
                      {t.readoutWaste} {mWastePct.toFixed(1)}%
                    </p>
                  </>
                ) : (
                  <p className="text-xs text-mess-muted">{t.mealNoDataLabel}</p>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* 7-Day Grouped Bar Chart */}
      <section className="bg-mess-surface border border-mess-border rounded-2xl p-5 md:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-mess-ink">
              {t.chartTitle}
            </h2>
            <p className="text-xs text-mess-muted">
              {t.chartSubtitle}
            </p>
          </div>
          <div className="flex items-center gap-5 text-xs font-semibold text-mess-ink shrink-0">
            <span className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-mess-green inline-block" aria-hidden="true" />
              {t.legendCooked}
            </span>
            <span className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-mess-red inline-block" aria-hidden="true" />
              {t.legendLeftover}
            </span>
          </div>
        </div>

        {/* Selected Day Quick Readout */}
        <div className="rounded-xl bg-mess-bg border border-mess-border px-4 py-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <span className="font-bold text-mess-ink">
            {activeRow.isToday ? `${t.todayWord} (${formatShortDate(activeRow.date)})` : `${activeRow.weekday}, ${activeRow.label}`}
          </span>
          <span className="text-mess-muted" aria-hidden="true">·</span>
          <span className="text-mess-muted tabular-nums">
            {t.readoutCooked} <strong className="font-mono text-mess-green">{activeRow.cooked}</strong>
          </span>
          <span className="text-mess-muted" aria-hidden="true">·</span>
          <span className="text-mess-muted tabular-nums">
            {t.readoutLeftover} <strong className="font-mono text-mess-red">{activeRow.leftover}</strong>
          </span>
          <span className="text-mess-muted" aria-hidden="true">·</span>
          <span className="text-mess-muted tabular-nums">
            {t.readoutWaste} <strong className="font-mono text-mess-ink">{activeRow.wastePct.toFixed(1)}%</strong>
          </span>
          <span className="text-mess-muted" aria-hidden="true">·</span>
          <span className="text-mess-muted tabular-nums">
            {t.readoutSaved} <strong className="font-mono text-mess-green">{activeRow.saved} {t.platesUnit}</strong>
          </span>
        </div>

        {/* Chart Area */}
        <div className="pt-2">
          <div className="flex gap-2 md:gap-3">
            {/* Y-Axis Labels */}
            <div className="flex flex-col justify-between items-end pb-11 pr-1 text-[11px] font-mono text-mess-muted h-[240px] shrink-0 tabular-nums">
              <span>{chartMax}</span>
              <span>{Math.round(chartMax * 0.75)}</span>
              <span>{Math.round(chartMax * 0.5)}</span>
              <span>{Math.round(chartMax * 0.25)}</span>
              <span>0</span>
            </div>

            {/* Bars + Gridlines */}
            <div className="relative flex-1 min-w-0">
              {/* Gridlines */}
              <div className="absolute inset-x-0 top-0 h-[196px] flex flex-col justify-between pointer-events-none" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((line) => (
                  <div
                    key={line}
                    className={`w-full border-t ${line === 4 ? 'border-mess-border' : 'border-mess-border/60 border-dashed'}`}
                  />
                ))}
              </div>

              {/* Columns */}
              <div className="relative grid grid-cols-7 gap-1.5 sm:gap-3 h-[240px]">
                {rows.map((row) => {
                  const isActive = activeRow.key === row.key;
                  const cookedHeight = row.cooked > 0 ? Math.max(4, (row.cooked / chartMax) * 100) : 0;
                  const leftoverHeight = row.leftover > 0 ? Math.max(4, (row.leftover / chartMax) * 100) : 0;
                  return (
                    <button
                      key={row.key}
                      type="button"
                      onClick={() => setSelectedDayKey(row.key)}
                      aria-label={t.chartBarAria(row.label, row.cooked, row.leftover)}
                      className={`group flex flex-col items-center h-full rounded-xl transition-colors cursor-pointer focus-visible:outline-offset-0 ${
                        isActive ? 'bg-mess-sage/75' : 'hover:bg-mess-bg'
                      }`}
                    >
                      {/* Plot height (196px) */}
                      <div className="h-[196px] w-full flex items-end justify-center gap-1 sm:gap-1.5 px-1">
                        {/* Cooked Bar */}
                        <div className="h-full flex flex-col items-center justify-end flex-1 max-w-[24px]">
                          {row.cooked > 0 && (
                            <span className="text-[10px] font-mono font-semibold text-mess-green mb-0.5 tabular-nums leading-none">
                              {row.cooked}
                            </span>
                          )}
                          <div
                            className="w-full rounded-t-md bg-mess-green transition-all duration-300"
                            style={{ height: `${cookedHeight}%` }}
                          />
                        </div>

                        {/* Leftover Bar */}
                        <div className="h-full flex flex-col items-center justify-end flex-1 max-w-[24px]">
                          {row.leftover > 0 && (
                            <span className="text-[10px] font-mono font-semibold text-mess-red mb-0.5 tabular-nums leading-none">
                              {row.leftover}
                            </span>
                          )}
                          <div
                            className="w-full rounded-t-md bg-mess-red transition-all duration-300"
                            style={{ height: `${leftoverHeight}%` }}
                          />
                        </div>
                      </div>

                      {/* X-Axis label */}
                      <div className="h-[44px] pt-2 flex flex-col items-center justify-start">
                        <span className={`text-[11px] leading-tight whitespace-nowrap ${isActive ? 'font-bold text-mess-ink' : 'font-medium text-mess-ink/80'}`}>
                          {row.label}
                        </span>
                        <span className="text-[10px] text-mess-muted leading-tight">
                          {row.isToday && row.loggedMeals < 3 && filter === 'total'
                            ? t.mealsLoggedBadge(row.loggedMeals)
                            : row.weekday}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Day-by-Day Table */}
      <section className="bg-mess-surface border border-mess-border rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-mess-border flex items-center justify-between gap-3">
          <h2 className="text-base font-bold text-mess-ink">{t.tableTitle}</h2>
          <button
            type="button"
            onClick={onGoToManager}
            className="text-xs font-semibold text-mess-green hover:underline whitespace-nowrap cursor-pointer"
          >
            {t.tableAddTodayBtn}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-mess-bg border-b border-mess-border text-xs font-semibold text-mess-muted">
              <tr>
                <th className="py-3 px-4 md:px-5 whitespace-nowrap">{t.colDay}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.colCooked}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.colEaten}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.colLeftover}</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">{t.colWaste}</th>
                <th className="py-3 px-4 md:px-5 text-right whitespace-nowrap">{t.colSaved}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mess-border">
              {[...rows].reverse().map((row) => (
                <tr
                  key={row.key}
                  onClick={() => setSelectedDayKey(row.key)}
                  className={`transition-colors cursor-pointer ${
                    activeRow.key === row.key ? 'bg-mess-sage/60' : 'hover:bg-mess-bg'
                  }`}
                >
                  <td className="py-3.5 px-4 md:px-5 whitespace-nowrap">
                    <span className="font-semibold text-mess-ink">
                      {row.isToday ? t.todayWord : formatShortDate(row.date)}
                    </span>
                    <span className="text-xs text-mess-muted ml-2">
                      {row.isToday && filter === 'total' && row.loggedMeals < 3
                        ? t.mealsLoggedBadge(row.loggedMeals)
                        : row.weekday}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono font-semibold text-mess-ink tabular-nums">
                    {row.loggedMeals > 0 ? row.cooked : '—'}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono text-mess-muted tabular-nums">
                    {row.loggedMeals > 0 ? row.eaten : '—'}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono font-semibold text-mess-red tabular-nums">
                    {row.loggedMeals > 0 ? row.leftover : '—'}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono text-mess-muted tabular-nums">
                    {row.loggedMeals > 0 && row.cooked > 0 ? `${row.wastePct.toFixed(1)}%` : '—'}
                  </td>
                  <td className="py-3.5 px-4 md:px-5 text-right font-mono font-bold text-mess-green tabular-nums">
                    {row.loggedMeals > 0 ? `+${row.saved}` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Reset Demo Data (inline confirm, no window.confirm) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
        <p className="text-xs text-mess-muted">
          {t.formulaFootnote}
        </p>

        {confirmingReset ? (
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs font-medium text-mess-ink">{t.resetConfirmPrompt}</span>
            <button
              type="button"
              onClick={() => {
                onResetDemo();
                setConfirmingReset(false);
                setSelectedDayKey(null);
              }}
              className="min-h-[40px] px-3.5 rounded-xl bg-mess-red text-white text-xs font-bold whitespace-nowrap cursor-pointer"
            >
              {t.resetConfirmYes}
            </button>
            <button
              type="button"
              onClick={() => setConfirmingReset(false)}
              className="min-h-[40px] px-3.5 rounded-xl border border-mess-border bg-mess-surface text-xs font-semibold text-mess-ink whitespace-nowrap cursor-pointer"
            >
              {t.cancelBtn}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmingReset(true)}
            className="self-start sm:self-auto min-h-[40px] px-3.5 rounded-xl border border-mess-border bg-mess-surface hover:bg-mess-sage text-xs font-semibold text-mess-ink flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.resetDemoBtn}</span>
          </button>
        )}
      </div>
    </div>
  );
}
