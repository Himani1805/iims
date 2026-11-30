import { Box } from "@chakra-ui/react";
import React from "react";

/** Thin-stroke icons tinted to HS Academic theme (navy / teal). */
function IconShell({ color = "#1B3A4B", children, ...rest }) {
  return (
    <Box
      as="span"
      display="inline-flex"
      alignItems="center"
      justifyContent="center"
      color={color}
      w="18px"
      h="18px"
      flexShrink={0}
      {...rest}
    >
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        {children}
      </svg>
    </Box>
  );
}

export function IconProfile(props) {
  return (
    <IconShell color="#1B3A4B" {...props}>
      <circle cx="12" cy="8" r="3.25" />
      <path d="M5.5 19.5c1.6-3.2 4-4.75 6.5-4.75s4.9 1.55 6.5 4.75" />
    </IconShell>
  );
}

export function IconUsers(props) {
  return (
    <IconShell color="#2A9D8F" {...props}>
      <circle cx="9" cy="8" r="2.75" />
      <path d="M3.75 18.5c1.2-2.5 3-3.75 5.25-3.75s4.05 1.25 5.25 3.75" />
      <circle cx="16.5" cy="8.5" r="2.25" />
      <path d="M14.25 14.6c1.35-.35 2.7.15 3.9 1.5.85.95 1.35 2.05 1.55 2.9" />
    </IconShell>
  );
}

export function IconLock(props) {
  return (
    <IconShell color="#1B3A4B" {...props}>
      <rect x="5.5" y="11" width="13" height="9" rx="2" />
      <path d="M8.5 11V8.5a3.5 3.5 0 0 1 7 0V11" />
      <circle cx="12" cy="15.5" r="1.1" fill="currentColor" stroke="none" />
    </IconShell>
  );
}

export function IconFolder(props) {
  return (
    <IconShell color="#2A9D8F" {...props}>
      <path d="M3.5 8.5V7a1.5 1.5 0 0 1 1.5-1.5h4l1.5 1.75H19a1.5 1.5 0 0 1 1.5 1.5V17A1.5 1.5 0 0 1 19 18.5H5A1.5 1.5 0 0 1 3.5 17V8.5z" />
    </IconShell>
  );
}

export function IconDoc(props) {
  return (
    <IconShell color="#1B3A4B" {...props}>
      <path d="M7 3.5h7.5L19 8v12.5a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1z" />
      <path d="M14.5 3.5V8H19" />
      <path d="M9 12.5h6M9 15.5h6M9 18.5h3.5" />
    </IconShell>
  );
}

export function IconGear(props) {
  return (
    <IconShell color="#1B3A4B" {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M5.6 5.6l1.55 1.55M16.85 16.85l1.55 1.55M18.4 5.6l-1.55 1.55M7.15 16.85l-1.55 1.55" />
    </IconShell>
  );
}

export function IconDashboard(props) {
  return (
    <IconShell color="#2A9D8F" {...props}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.25" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.25" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.25" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.25" />
    </IconShell>
  );
}

export function IconWorkspace(props) {
  return (
    <IconShell color="#2A9D8F" {...props}>
      <rect x="3.5" y="5" width="17" height="12.5" rx="1.5" />
      <path d="M3.5 9h17M9 5v12.5" />
    </IconShell>
  );
}

export function IconLogout(props) {
  return (
    <IconShell color="#E53E3E" {...props}>
      <path d="M12 3.5v8" />
      <path d="M7.5 6.2A7 7 0 1 0 16.5 6.2" />
    </IconShell>
  );
}
