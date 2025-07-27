import { Link } from "react-router-dom";

import * as fontStyles from "../styles/fontStyles";

export default function Footer() {
    const colorTextFooter = "text-(--white)";

    return(
        <div className="flex px-10 py-12 bg-(--dark-blue) flex-col gap-6 overflow-hidden">
            {/* Top */}
            <div className="flex gap-auto">
                {/* Left */}
                <div className="flex-1 inline-flex flex-col items-start gap-8">
                    <div className={`${fontStyles.titleFontStyle} ${colorTextFooter} text-7xl`}>
                        Blogpress
                    </div>
                    <div className="px-2 inline-flex gap-2.5">
                        <div className={`w-[80%] ${fontStyles.textFontStyle} ${colorTextFooter}`}>
                            Discover fresh perspectives and stay informed with BlogPress, your daily dose of compelling blog posts.
                        </div>
                    </div>
                </div>
                {/* Right */}
                <div className="w-fit pt-6 flex justify-start items-start gap-16">
                    <div className="px-2 inline-flex flex-col justify-start items-start gap-2">
                        <h2 className={`${fontStyles.headerSectionFontStyle} ${colorTextFooter}`}>
                            Navigation
                        </h2>
                        <div className=" flex flex-col justify-start items-start gap-2">
                            <ul className="flex-col space-y-2">
                                <li><Link to="/"        className={`${fontStyles.textFontStyle} ${colorTextFooter}`}>Home</Link></li>
                                <li><Link to="/blogs"   className={`${fontStyles.textFontStyle} ${colorTextFooter}`}>Blogs</Link></li>
                                <li><Link to="/users"   className={`${fontStyles.textFontStyle} ${colorTextFooter}`}>Users</Link></li>
                                <li><Link to="/profile" className={`${fontStyles.textFontStyle} ${colorTextFooter}`}>Profile</Link></li>
                            </ul>
                        </div>
                    </div>
                    <div className="w-48 px-2.5 inline-flex flex-col justify-start items-start gap-2">
                        <h2 className={`${fontStyles.headerSectionFontStyle} ${colorTextFooter}`}>
                            Contact
                        </h2>
                        <div className=" flex flex-col justify-start items-start gap-2">
                            <a href="#" className={`${fontStyles.textFontStyle} ${colorTextFooter}`}>
                                President University, Jl. Ki Hajar Dewantara
                            </a>
                            <a href="#" className={`${fontStyles.textFontStyle} ${colorTextFooter}`}>
                                contact@blogpress.com
                            </a>
                        </div>
                    </div>
                    <div className="w-48 px-2.5 inline-flex flex-col justify-start items-start gap-2">
                        <h2 className={`${fontStyles.headerSectionFontStyle} ${colorTextFooter}`}>
                            Community
                        </h2>
                        <div className=" flex flex-col justify-start items-start gap-2">
                            <a href="#" className={`${fontStyles.textFontStyle} ${colorTextFooter}`}>
                                LinkedIn
                            </a>
                            <a href="#" className={`${fontStyles.textFontStyle} ${colorTextFooter}`}>
                                Discord
                            </a>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom */}
            <div className="mx-2 self-stretch pb-3 border-b border-(--gold) inline-flex justify-start items-end gap-5">
                <div className="w-80 inline-flex flex-col justify-start items-start gap-1">
                    <div className="h-4">
                        <p className={`${fontStyles.altFontStyle} text-(--gold)`}>
                            © Blogpress 2025
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}