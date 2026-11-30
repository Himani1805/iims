import { ChevronDownIcon, HamburgerIcon } from "@chakra-ui/icons";
import {
  Box,
  Button,
  Divider,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
  DrawerOverlay,
  Flex,
  IconButton,
  Image,
  Menu,
  MenuButton,
  MenuDivider,
  MenuGroup,
  MenuItem,
  MenuList,
  Text,
  useDisclosure,
} from "@chakra-ui/react";
import React from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  IconDashboard,
  IconDoc,
  IconFolder,
  IconGear,
  IconLock,
  IconLogout,
  IconProfile,
  IconUsers,
  IconWorkspace,
} from "./menuIcons";
import NotificationBell from "./NotificationBell";

const NAVY = "#1B3A4B";
const TEAL = "#2A9D8F";
const HOVER = "#f0f7fb";
const ITEM_COLOR = "#2D3748";

function roleLabel(user) {
  if (user?.designation) return user.designation;
  if (user?.role === "admin") return "Admin";
  return user?.role || "User";
}

function NavRow({ icon, label, onClick, to, danger }) {
  const shared = {
    py: 2.5,
    px: 4,
    color: danger ? "#E53E3E" : ITEM_COLOR,
    fontWeight: danger ? "600" : "500",
    icon,
    _hover: { bg: danger ? "#FFF5F5" : HOVER },
  };

  if (to) {
    return (
      <MenuItem as={RouterLink} to={to} {...shared}>
        {label}
      </MenuItem>
    );
  }

  return (
    <MenuItem onClick={onClick} {...shared}>
      {label}
    </MenuItem>
  );
}

function DrawerNavButton({ icon, label, onClick, danger }) {
  return (
    <Button
      variant="ghost"
      justifyContent="flex-start"
      leftIcon={icon}
      onClick={onClick}
      color={danger ? "#E53E3E" : ITEM_COLOR}
      fontWeight={danger ? "600" : "500"}
      _hover={{ bg: danger ? "#FFF5F5" : HOVER }}
    >
      {label}
    </Button>
  );
}

export default function Header() {
  const { user, isAuthenticated, hasPermission, homePath, logout } = useAuth();
  const navigate = useNavigate();
  const { isOpen, onOpen, onClose } = useDisclosure();

  const showAdminSection =
    hasPermission("manage_users") ||
    hasPermission("manage_master_data") ||
    hasPermission("manage_roles") ||
    hasPermission("view_audit_logs") ||
    hasPermission("access_admin_panel");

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
      borderBottom={`2px solid ${NAVY}`}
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
          backgroundColor={NAVY}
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
          color={NAVY}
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

        <Flex
          display={{ base: "none", md: "flex" }}
          alignItems="center"
          gap={2}
          flexShrink={0}
          minH="70px"
        >
          {isAuthenticated && (
            <Box pr={1}>
              <NotificationBell />
            </Box>
          )}

          <Flex
            alignItems="center"
            gap="10px"
            px="12px"
            borderLeft={`3px double ${TEAL}`}
            borderLeftRadius="20px"
            minH="70px"
          >
            {isAuthenticated ? (
              <Menu placement="bottom-end" isLazy>
                <MenuButton
                  as={Button}
                  variant="ghost"
                  px={2}
                  py={1}
                  h="auto"
                  minH="56px"
                  borderRadius="10px"
                  _hover={{ bg: HOVER }}
                  _active={{ bg: "#e7f2f8" }}
                  rightIcon={<ChevronDownIcon color={NAVY} />}
                >
                  <Flex align="center" gap={3}>
                    <Image
                      src="/images/hs-logo.jpg"
                      width="36px"
                      height="36px"
                      borderRadius="full"
                      objectFit="cover"
                      alt="Profile"
                      border={`2px solid ${TEAL}`}
                    />
                    <Box textAlign="left" maxW="170px">
                      <Text fontSize="15px" lineHeight="1.2" fontWeight="700" noOfLines={1} color={NAVY}>
                        {user?.name || "User"}
                      </Text>
                      <Text fontSize="12px" color="gray.500" noOfLines={1}>
                        {roleLabel(user)}
                      </Text>
                    </Box>
                  </Flex>
                </MenuButton>

                <MenuList
                  minW="270px"
                  py={2}
                  borderRadius="12px"
                  border="1px solid #e2e8f0"
                  boxShadow="0 10px 30px rgba(27, 58, 75, 0.12)"
                  zIndex={1400}
                >
                  <Box px={4} pt={2} pb={3}>
                    <Text fontWeight="700" color={NAVY} noOfLines={1}>
                      {user?.name || "User"}
                    </Text>
                    <Text fontSize="13px" color="gray.500" noOfLines={1}>
                      {roleLabel(user)}
                    </Text>
                    <Text fontSize="13px" color="gray.500" noOfLines={1}>
                      {user?.email || ""}
                    </Text>
                  </Box>

                  <MenuDivider my={0} borderColor="#edf2f7" />

                  <NavRow icon={<IconProfile />} label="Profile" to="/profile" />

                  {showAdminSection && (
                    <>
                      <MenuDivider my={0} borderColor="#edf2f7" />
                      <MenuGroup
                        title="ADMINISTRATION"
                        color="#718096"
                        fontSize="11px"
                        fontWeight="700"
                        letterSpacing="0.06em"
                        ml={1}
                      >
                        {hasPermission("manage_users") && (
                          <NavRow icon={<IconUsers />} label="User Management" to="/admin/users" />
                        )}
                        {hasPermission("manage_roles") && (
                          <NavRow icon={<IconLock />} label="Roles & Permissions" to="/admin/roles" />
                        )}
                        {hasPermission("manage_master_data") && (
                          <NavRow icon={<IconFolder />} label="Master" to="/admin/master-data" />
                        )}
                        {hasPermission("view_audit_logs") && (
                          <NavRow icon={<IconDoc />} label="Audit Logs" to="/admin/audit-logs" />
                        )}
                        {hasPermission("access_admin_panel") && (
                          <NavRow icon={<IconGear />} label="Settings" to="/admin/settings" />
                        )}
                      </MenuGroup>
                    </>
                  )}

                  {(hasPermission("access_admin_panel") ||
                    hasPermission("access_user_workspace")) && (
                    <>
                      <MenuDivider my={0} borderColor="#edf2f7" />
                      {hasPermission("access_admin_panel") && (
                        <NavRow
                          icon={<IconDashboard />}
                          label="Admin Dashboard"
                          to="/admin/dashboard"
                        />
                      )}
                      {hasPermission("access_user_workspace") && (
                        <NavRow
                          icon={<IconWorkspace />}
                          label="User Workspace"
                          to="/user/dashboard"
                        />
                      )}
                    </>
                  )}

                  <MenuDivider my={0} borderColor="#edf2f7" />
                  <NavRow icon={<IconLogout />} label="Logout" onClick={handleLogout} danger />
                </MenuList>
              </Menu>
            ) : (
              <Flex gap={2}>
                <Button as={RouterLink} to="/login" size="sm" variant="ghost" color={NAVY}>
                  Login
                </Button>
                <Button
                  as={RouterLink}
                  to="/signup"
                  size="sm"
                  bg={NAVY}
                  color="white"
                  _hover={{ bg: "#14303e" }}
                >
                  Sign Up
                </Button>
              </Flex>
            )}
          </Flex>
        </Flex>

        <Flex display={{ base: "inline-flex", md: "none" }} align="center" gap={1} flexShrink={0}>
          {isAuthenticated && <NotificationBell />}
          <IconButton
            aria-label="Open menu"
            icon={<HamburgerIcon />}
            variant="outline"
            borderColor={NAVY}
            color={NAVY}
            onClick={onOpen}
          />
        </Flex>
      </Flex>

      <Drawer isOpen={isOpen} placement="right" onClose={onClose}>
        <DrawerOverlay />
        <DrawerContent>
          <DrawerCloseButton />
          <DrawerHeader borderBottomWidth="1px" color={NAVY} pb={3}>
            {isAuthenticated ? (
              <Box pr={6}>
                <Text fontWeight="700">{user?.name || "Account"}</Text>
                <Text fontSize="13px" color="gray.500" fontWeight="400">
                  {roleLabel(user)}
                </Text>
                <Text fontSize="13px" color="gray.500" fontWeight="400">
                  {user?.email}
                </Text>
              </Box>
            ) : (
              "Menu"
            )}
          </DrawerHeader>
          <DrawerBody>
            <Flex direction="column" gap={1} pt={2}>
              {isAuthenticated ? (
                <>
                  <DrawerNavButton
                    icon={<IconProfile />}
                    label="Profile"
                    onClick={() => go("/profile")}
                  />

                  {showAdminSection && (
                    <>
                      <Divider my={2} />
                      <Text
                        fontSize="11px"
                        fontWeight="700"
                        color="gray.500"
                        letterSpacing="0.06em"
                        px={2}
                      >
                        ADMINISTRATION
                      </Text>
                      {hasPermission("manage_users") && (
                        <DrawerNavButton
                          icon={<IconUsers />}
                          label="User Management"
                          onClick={() => go("/admin/users")}
                        />
                      )}
                      {hasPermission("manage_roles") && (
                        <DrawerNavButton
                          icon={<IconLock />}
                          label="Roles & Permissions"
                          onClick={() => go("/admin/roles")}
                        />
                      )}
                      {hasPermission("manage_master_data") && (
                        <DrawerNavButton
                          icon={<IconFolder />}
                          label="Master"
                          onClick={() => go("/admin/master-data")}
                        />
                      )}
                      {hasPermission("view_audit_logs") && (
                        <DrawerNavButton
                          icon={<IconDoc />}
                          label="Audit Logs"
                          onClick={() => go("/admin/audit-logs")}
                        />
                      )}
                      {hasPermission("access_admin_panel") && (
                        <DrawerNavButton
                          icon={<IconGear />}
                          label="Settings"
                          onClick={() => go("/admin/settings")}
                        />
                      )}
                    </>
                  )}

                  <Divider my={2} />
                  {hasPermission("access_admin_panel") && (
                    <DrawerNavButton
                      icon={<IconDashboard />}
                      label="Admin Dashboard"
                      onClick={() => go("/admin/dashboard")}
                    />
                  )}
                  {hasPermission("access_user_workspace") && (
                    <DrawerNavButton
                      icon={<IconWorkspace />}
                      label="User Workspace"
                      onClick={() => go("/user/dashboard")}
                    />
                  )}

                  <Divider my={2} />
                  <DrawerNavButton
                    icon={<IconLogout />}
                    label="Logout"
                    onClick={handleLogout}
                    danger
                  />
                </>
              ) : (
                <>
                  <Button variant="outline" borderColor={NAVY} onClick={() => go("/login")}>
                    Login
                  </Button>
                  <Button bg={NAVY} color="white" _hover={{ bg: "#14303e" }} onClick={() => go("/signup")}>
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
