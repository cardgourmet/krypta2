import { UnstyledButton } from '@mantine/core';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuTrigger,
} from '@radix-ui/react-dropdown-menu';
import { Menu } from '@/parcels/generic/Menu/Menu';
import { isAppLocale } from '@/parcels/i18n/locales';
import { useLocale } from '@/parcels/i18n/useLocale';
import { NavItem } from '@/parcels/layout/NavItem/NavItem';

export const LanguageSelectorNavItem = () => {
  const [locale, setLocale] = useLocale();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <NavItem asChild hasDropdown>
          <UnstyledButton>Language</UnstyledButton>
        </NavItem>
      </DropdownMenuTrigger>

      <DropdownMenuContent asChild sideOffset={8}>
        <Menu fullTriggerWidth>
          <DropdownMenuRadioGroup
            onValueChange={async (value) => {
              if (isAppLocale(value)) await setLocale(value);
            }}
            value={locale}
          >
            <Menu.DropdownRadioItem value="en">English</Menu.DropdownRadioItem>
            <Menu.DropdownRadioItem value="de">Deutsch</Menu.DropdownRadioItem>
          </DropdownMenuRadioGroup>
        </Menu>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
