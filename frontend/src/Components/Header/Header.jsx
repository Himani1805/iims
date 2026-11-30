import { HamburgerIcon } from "@chakra-ui/icons";
import {
  Box,
  Button,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
  DrawerOverlay,
  Flex,
  IconButton,
  Image,
  Text,
  useDisclosure,
} from "@chakra-ui/react";
import React from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Header() {
  const { user, isAuthenticated, hasPermission, homePath, logout } = useAuth();
  const navigate = useNavigate();
  const { isOpen, onOpen, onClose } = useDisclosure();

  function handleLogout() {
    onClose();
    logout();
    navigate("/login");
  }

  function go(path) {
    onClose();
    navigate(path);
  }

  return (
    <Box
      as="header"
      position="sticky"
      top={0}
      zIndex={1000}
      bg="white"
      borderBottom="2px solid #1B3A4B"
      mb={{ base: 3, md: 6 }}
    >
      <Flex
        width="100%"
        maxW="1400px"
        mx="auto"
        justifyContent="space-between"
        alignItems="center"
        minH={{ base: "60px", md: "70px" }}
        px={{ base: 2, md: 0 }}
        gap={2}
      >
        <Flex
          as={RouterLink}
          to={isAuthenticated ? homePath : "/"}
          backgroundColor="#1B3A4B"
          alignItems="center"
          gap={{ base: "8px", md: "12px" }}
          px={{ base: "10px", md: "14px" }}
          py="8px"
          minH={{ base: "60px", md: "70px" }}
          flexShrink={0}
          _hover={{ textDecoration: "none" }}
        >
          <Image
            src="/images/hs-logo.jpg"
            height={{ base: "36px", md: "48px" }}
            width={{ base: "36px", md: "48px" }}
            borderRadius="10px"
            objectFit="cover"
            alt="HS Academic Portal"
          />
          <Box color="white" lineHeight="1.15" display={{ base: "none", sm: "block" }}>
            <Text fontSize={{ base: "13px", md: "15px" }} fontWeight="700">
              HS Academic
            </Text>
            <Text fontSize="11px" opacity={0.85} display={{ base: "none", md: "block" }}>
              Personal Campus Suite
            </Text>
          </Box>
        </Flex>

        <Box
          as={RouterLink}
          to={isAuthenticated ? homePath : "/"}
          fontSize={{ base: "14px", sm: "18px", md: "26px" }}
          fontWeight="700"
          color="#1B3A4B"
          whiteSpace="nowrap"
          px={{ base: 1, md: 3 }}
          textAlign="center"
          flex="1"
          overflow="hidden"
          textOverflow="ellipsis"
          _hover={{ textDecoration: "none", color: "#14303e" }}
        >
          HS Academic Portal
        </Box>

        {/* Desktop actions */}
        <Flex
          display={{ base: "none", md: "flex" }}
          alignItems="center"
          gap="10px"
          px="12px"
          borderLeft="3px double #2A9D8F"
          borderLeftRadius="20px"
          flexShrink={0}
          minH="70px"
        >
          {isAuthenticated ? (
            <>
              <Image
                src="/images/hs-logo.jpg"
                width="36px"
                height="36px"
                borderRadius="full"
                objectFit="cover"
                alt="Profile"
              />
              <Box maxW="160px">
                <Text fontSize="15px" lineHeight="1.2" fontWeight="600" noOfLines={1}>
                  {user?.name || "User"}
                </Text>
                <Text fontSize="12px" color="gray.600" noOfLines={1}>
                  {user?.designation
                    ? `${user.designation} · ${user?.role || "user"}`
                    : user?.role || "user"}
                </Text>
              </Box>
              {hasPermission("access_admin_panel") && (
                <Button as={RouterLink} to="/admin/dashboard" size="sm" variant="ghost">
                  Admin
                </Button>
              )}
              {hasPermission("access_user_workspace") && (
                <Button as={RouterLink} to="/user/dashboard" size="sm" variant="ghost">
                  Workspace
                </Button>
              )}
              {hasPermission("manage_users") && (
                <Button as={RouterLink} to="/admin/users" size="sm" variant="ghost">
                  Users
                </Button>
              )}
              {hasPermission("manage_roles") && (
                <Button as={RouterLink} to="/admin/roles" size="sm" variant="ghost">
                  Roles
                </Button>
              )}
              {hasPermission("manage_master_data") && (
                <Button as={RouterLink} to="/admin/master-data" size="sm" variant="ghost">
                  Master Data
                </Button>
              )}
              <Button size="sm" variant="outline" onClick={handleLogout}>
                Logout
              </Button>
            </>
          ) : (
            <Flex gap={2}>
              <Button as={RouterLink} to="/login" size="sm" variant="ghost">
                Login
              </Button>
              <Button
                as={RouterLink}
                to="/signup"
                size="sm"
                bg="#1B3A4B"
                color="white"
                _hover={{ bg: "#14303e" }}
              >
                Sign Up
              </Button>
            </Flex>
          )}
        </Flex>

        {/* Mobile menu */}
        <IconButton
          display={{ base: "inline-flex", md: "none" }}
          aria-label="Open menu"
          icon={<HamburgerIcon />}
          variant="outline"
          borderColor="#1B3A4B"
          onClick={onOpen}
          flexShrink={0}
        />
      </Flex>

      <Drawer isOpen={isOpen} placement="right" onClose={onClose}>
        <DrawerOverlay />
        <DrawerContent>
          <DrawerCloseButton />
          <DrawerHeader borderBottomWidth="1px" color="#1B3A4B">
            {isAuthenticated ? user?.name || "Account" : "Menu"}
          </DrawerHeader>
          <DrawerBody>
            <Flex direction="column" gap={3} pt={2}>
              {isAuthenticated ? (
                <>
                  <Text fontSize="sm" color="gray.600">
                    {user?.designation ? `Designation: ${user.designation}` : null}
                    {user?.designation ? " · " : ""}
                    Access role: {user?.role || "user"}
                  </Text>
                  {hasPermission("access_admin_panel") && (
                    <Button variant="outline" onClick={() => go("/admin/dashboard")}>
                      Admin Dashboard
                    </Button>
                  )}
                  {hasPermission("access_user_workspace") && (
                    <Button variant="outline" onClick={() => go("/user/dashboard")}>
                      User Workspace
                    </Button>
                  )}
                  {hasPermission("manage_users") && (
                    <Button variant="outline" onClick={() => go("/admin/users")}>
                      Users
                    </Button>
                  )}
                  {hasPermission("manage_roles") && (
                    <Button variant="outline" onClick={() => go("/admin/roles")}>
                      Roles & Permissions
                    </Button>
                  )}
                  {hasPermission("manage_master_data") && (
                    <Button variant="outline" onClick={() => go("/admin/master-data")}>
                      Master Data
                    </Button>
                  )}
                  <Button
                    bg="#1B3A4B"
                    color="white"
                    _hover={{ bg: "#14303e" }}
                    onClick={handleLogout}
                  >
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" onClick={() => go("/login")}>
                    Login
                  </Button>
                  <Button
                    bg="#1B3A4B"
                    color="white"
                    _hover={{ bg: "#14303e" }}
                    onClick={() => go("/signup")}
                  >
                    Sign Up
                  </Button>
                </>
              )}
            </Flex>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </Box>
  );
}
