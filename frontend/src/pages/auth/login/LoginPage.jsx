import React, { useState } from 'react';
import { MdOutlineMail, MdPassword } from 'react-icons/md';
import { Link } from 'react-router-dom';
import XSvg from '../../../components/svg/X';
import AuthLayout from '../AuthLayout';

const LoginPage = () => {
  const [formData, setFormData] = useState({
    username: "",
    password: ""
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log(formData);
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const isError = false;

  return (
    <AuthLayout>
      <form className='lg:w-2/3 mx-auto md:mx-20 flex flex-col gap-4' onSubmit={handleSubmit}>
        <XSvg className='w-24 lg:hidden fill-white' />
        <h1 className='text-4xl font-extrabold text-white'>{"Let's"} go.</h1>

        <label className='input input-bordered rounded flex items-center gap-2'>
          <MdOutlineMail />
          <input
            type='text'
            className='grow'
            placeholder='username'
            name='username'
            onChange={handleInputChange}
            value={formData.username}
          />
        </label>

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

        <button className='btn rounded-full btn-primary text-white'>Login</button>

        {isError && <p className='text-red-500'>Something went wrong</p>}
      </form>

      <div className='flex flex-col lg:w-2/3 gap-2 mt-4'>
        <p className='text-white text-lg'>{"Don't"} have an account?</p>
        <Link to='/signup'>
          <button className='btn rounded-full btn-primary text-white btn-outline w-full'>
            Sign up
          </button>
        </Link>
      </div>
    </AuthLayout>
  );
};

export default LoginPage;