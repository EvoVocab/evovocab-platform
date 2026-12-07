import '@testing-library/jest-dom/vitest';

import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RegisterForm } from '../../features/auth/components/register-form';

// Một hàm rỗng giả lập
const resolverMock = vi.fn();

// Mock cho thằng register schema, để test không phụ thuộc vào bản thân thằng zod schema
vi.mock('@hookform/resolvers/zod', () => ({
  zodResolver: () => resolverMock, // Ở trong file test này thì useFrom sẽ dùng resolverMock, thay vì registerSchema như trogn register form
}));

describe('Register Page', () => {
  beforeEach(() => {
    resolverMock.mockReset(); // xóa sạch ký ức về bài test trước (số lần bị gọi, ....)
    resolverMock.mockResolvedValue({ values: {}, errors: {} }); // set giá trị trả về mặc định với mockResolvedValue
  });

  it('should render the registration fields and submit button successfully', () => {
    render(<RegisterForm onSubmitForm={vi.fn()} />);

    expect(screen.getByText('Đăng ký', { selector: 'p' })).toBeInTheDocument();
    expect(screen.getByLabelText('Họ và tên')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Mật khẩu')).toHaveAttribute('type', 'password');
    expect(screen.getByLabelText('Xác thực mật khẩu')).toHaveAttribute('type', 'password');
    expect(screen.getByRole('button', { name: 'Đăng ký' })).toBeInTheDocument();
  });

  it('should show and hide the password when its visibility button is clicked', async () => {
    const user = userEvent.setup();
    render(<RegisterForm onSubmitForm={vi.fn()} />);

    await user.click(screen.getAllByRole('button', { name: 'Hiển thị mật khẩu' })[0]);
    expect(screen.getByLabelText('Mật khẩu')).toHaveAttribute('type', 'text');

    await user.click(screen.getByRole('button', { name: 'Ẩn mật khẩu' }));
    expect(screen.getByLabelText('Mật khẩu')).toHaveAttribute('type', 'password');
  });

  it('should disable fields and submit button while submitting', () => {
    render(<RegisterForm isSubmitting onSubmitForm={vi.fn()} />);

    expect(screen.getByLabelText('Họ và tên')).toBeDisabled();
    expect(screen.getByLabelText('Email')).toBeDisabled();
    expect(screen.getByLabelText('Mật khẩu')).toBeDisabled();
    expect(screen.getByLabelText('Xác thực mật khẩu')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Đăng ký' })).toBeDisabled();
  });

  it.each([
    ['Họ và tên', 'fullName'],
    ['Email', 'email'],
    ['Mật khẩu', 'password'],
    ['Xác thực mật khẩu', 'confirmPassword'],
  ])('should render a non-empty field error for %s', async (label, fieldName) => {
    resolverMock.mockResolvedValue({
      values: {},
      errors: { [fieldName]: { type: 'validation', message: 'Có lỗi xảy ra' } },
    });
    render(<RegisterForm onSubmitForm={vi.fn()} />);

    // khi label hiện tại mất focus cũng là lúc lỗi hiện
    fireEvent.blur(screen.getByLabelText(label));

    const fieldError = await screen.findByRole('alert');
    expect(fieldError).toHaveAttribute('data-slot', 'field-error');
    expect(fieldError).toHaveTextContent(/\S/);
  });
});
