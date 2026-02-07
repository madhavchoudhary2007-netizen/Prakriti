export default function Disclaimer() {
  return (
    <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-800">
      <div className="flex gap-2">
        <svg className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
        <div>
          <p className="font-semibold mb-1">Medical Disclaimer</p>
          <p>
            This application is strictly an educational and informational tool. It is not a substitute
            for professional medical advice, diagnosis, or treatment. The information provided about
            medicinal plants reflects traditional knowledge and should not be used to self-diagnose or
            self-treat any condition. Always consult a qualified healthcare provider before using any
            herbal remedy.
          </p>
        </div>
      </div>
    </div>
  );
}
