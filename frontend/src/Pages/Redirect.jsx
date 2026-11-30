import { Flex, Text } from "@chakra-ui/react";
import React from "react";
import { useLocation, useParams } from "react-router-dom";
import ModuleWorkspace from "../Components/ModuleWorkspace";
import { moduleConfig } from "../assets/js/modules.js";

export default function Redirect() {
  const { name } = useParams();
  const location = useLocation();
  const isUserArea = location.pathname.startsWith("/user/");

  if (!name || !moduleConfig[name]) {
    return (
      <Flex justifyContent="center" py={16}>
        <Text fontSize="20px">Module not found</Text>
      </Flex>
    );
  }

  return (
    <ModuleWorkspace
      moduleKey={name}
      backTo={isUserArea ? "/user/dashboard" : "/admin/dashboard"}
    />
  );
}
