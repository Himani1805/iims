import { Box, Button, Flex, Text } from "@chakra-ui/react";
import React from "react";
import { Link as RouterLink } from "react-router-dom";

export default function AuditLogs() {
  return (
    <Box px={{ base: 3, md: 6 }} pb={10}>
      <Flex justify="space-between" align="center" mb={5} gap={3} flexWrap="wrap">
        <Box>
          <Text fontSize={{ base: "20px", md: "26px" }} fontWeight="700" color="#1B3A4B">
            Audit Logs
          </Text>
          <Text fontSize="sm" color="gray.600">
            Track create / update / delete activity
          </Text>
        </Box>
        <Button as={RouterLink} to="/admin/dashboard" variant="outline" borderColor="#1B3A4B">
          Back to Dashboard
        </Button>
      </Flex>
      <Box bg="white" border="1px solid #e2e8f0" borderRadius="12px" p={6}>
        <Text color="gray.600">
          Audit log history will appear here. Hook this to record and role-change events next.
        </Text>
      </Box>
    </Box>
  );
}
