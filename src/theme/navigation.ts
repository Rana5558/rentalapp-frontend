/** Soft cross-fade between major app areas (welcome / auth / booker / host). */
export const rootStackOptions = {
  animation: 'fade' as const,
  animationDuration: 280,
  gestureEnabled: true,
};

/** Standard push/pop inside a flow (search → detail → checkout). */
export const flowStackOptions = {
  animation: 'slide_from_right' as const,
  animationDuration: 320,
  gestureEnabled: true,
  fullScreenGestureEnabled: true,
};

/** Auth screens — gentle rise. */
export const authStackOptions = {
  animation: 'fade_from_bottom' as const,
  animationDuration: 300,
  gestureEnabled: true,
};
