import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../AuthLayout';
import XSvg from '../../../components/svg/X';

import { MdDriveFileRenameOutline, MdOutlineMail, MdPassword } from "react-icons/md";
import { FaUser } from "react-icons/fa";
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';

const SignUpPage = () => {

  const [formData, setFormData] = useState({
    email: "",
    username: "",
    fullName: "",
    password: "",
  });

  const { mutate:signUpMutation, isError, isPending, error } = useMutation({
    mutationFn: async ({ email, username, fullName, password }) => {
      try {
        const res = await fetch("/api/auth/signup", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, username, fullName, password }),
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Something went wrong");
        }
        return data;
      } catch (error) {
        console.error(error);
        throw error;
      }
    },
    onSuccess: (data) => {
      console.log(data);
      toast.success("Account created successfully");
    },
  });

  const handleSubmit = (e) => {
  e.preventDefault();

  for (const key in formData) {
    if (!formData[key].trim()) {
      toast.error(`${key} is required`);
      return;
    }
  }

  if (formData.password.length < 6) {
    toast.error("Password must be at least 6 characters");
    return;
  }

  signUpMutation(formData);
  console.log(formData);
};

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <AuthLayout>
      <form className='lg:w-2/3 mx-auto md:mx-20 flex flex-col gap-4' onSubmit={handleSubmit}>
        <XSvg className="w-24 lg:hidden fill-white" />
        <h1 className="text-4xl text-white font-extrabold">Join today.</h1>

        <label className='input input-bordered rounded flex items-center gap-2'>
          <MdOutlineMail />
          <input
            type='email'
            className='grow'
            placeholder='Email'
            name='email'
            onChange={handleInputChange}
            value={formData.email}
          />
        </label>

        <div className="flex gap-4 flex-wrap">
          <label className='input input-bordered rounded flex items-center gap-2'>
            <FaUser />
            <input
              type='text'
              className='grow'
              placeholder='Username'
              name='username'
              onChange={handleInputChange}
              value={formData.username}
            />
          </label>

          <label className='input input-bordered rounded flex items-center gap-2'>
            <MdDriveFileRenameOutline />
            <input
              type='text'
              className='grow'
              placeholder='Full Name'
              name='fullName'
              onChange={handleInputChange}
              value={formData.fullName}
            />
          </label>
        </div>

        <label className='input input-bordered rounded flex items-center gap-2'>
          <MdPassword />
          <input
            type='password'
            className='grow'
            placeholder='Password'
            name='password'
            onChange={handleInputChange}
            value={formData.password}
          />
        </label>

        <button className='btn rounded-full btn-primary text-white'>
          {isPending ? "Loading" : "Sign up"}
        </button>

        {isError && <p className='text-red-500'>
          {error.message}
        </p>}
      </form>

      <div className='flex flex-col lg:w-2/3 gap-2 mt-4'>
        <p className='text-white text-lg'>Already have an account?</p>
        <Link to='/login'>
          <button className='btn rounded-full btn-primary text-white btn-outline w-full'>
            Sign in
          </button>
        </Link>
      </div>
    </AuthLayout>
  );
};

export default SignUpPage;