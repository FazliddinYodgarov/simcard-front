import { useSelector, useDispatch } from 'react-redux';
import { toggleTheme, setTheme } from '../store/themeSlice';

export const useTheme = () => {
  const dispatch = useDispatch();
  const theme = useSelector((state) => state.theme);

  return {
    mode: theme.mode,
    toggleTheme: () => dispatch(toggleTheme()),
    setTheme: (mode) => dispatch(setTheme(mode)),
  };
};
