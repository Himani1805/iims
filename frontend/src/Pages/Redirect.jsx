import { Flex, Text } from "@chakra-ui/react";
import React from "react";
import { useLocation, useParams } from "react-router-dom";
import AttendanceBoard from "../Components/modules/AttendanceBoard";
import TimetableGrid from "../Components/modules/TimetableGrid";
import ModuleWorkspace from "../Components/ModuleWorkspace";
import { moduleConfig } from "../assets/js/modules.js";

const ATTENDANCE_MODULES = new Set([
  "studentattendanceregister",
  "bulkattendance",
  "studenteventattendance",
  "attendanceremarks",
]);

const TIMETABLE_MODULES = new Set([
  "pretimetable",
  "timetable",
  "viewtimetable",
  "schooltimetable",
  "roomtimetable",
]);

export default function Redirect() {
  const { name } = useParams();
  const location = useLocation();
  const isUserArea = location.pathname.startsWith("/user/");
  const backTo = isUserArea ? "/user/dashboard" : "/admin/dashboard";

  if (!name || !moduleConfig[name]) {
    return (
      <Flex justifyContent="center" py={16}>
        <Text fontSize="20px">Module not found</Text>
      </Flex>
    );
  }

  if (ATTENDANCE_MODULES.has(name)) {
    return <AttendanceBoard moduleKey={name} backTo={backTo} />;
  }

  if (TIMETABLE_MODULES.has(name)) {
    return <TimetableGrid moduleKey={name} backTo={backTo} />;
  }

  return <ModuleWorkspace moduleKey={name} backTo={backTo} />;
}
