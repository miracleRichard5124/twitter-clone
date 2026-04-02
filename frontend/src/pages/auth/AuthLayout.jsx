import XSvg from "../../components/svg/X";

const AuthLayout = ({ children }) => {
  return (
    <div className="flex max-w-screen-xl mx-auto h-screen px-10">
      
      <div className="flex-1 items-center justify-center hidden lg:flex">
        <XSvg className="lg:w-2/3 fill-white" />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center">
        {children}
      </div>

    </div>
  );
};

export default AuthLayout;