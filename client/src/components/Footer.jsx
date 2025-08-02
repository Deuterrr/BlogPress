import { Link } from "react-router-dom";

import * as fontStyles from "../styles/fontStyles";

export default function Footer() {
    const colorTextFooter = "text-(--white)";

    const linkStyle = "";

    return(
        <div className="flex px-10 py-12 bg-(--dark-blue) flex-col gap-12 overflow-hidden">
            {/* Top */}
            <div className="flex gap-auto">
                {/* Left */}
                <div className="flex-1 inline-flex flex-col items-start gap-8">
                    <div className={`${fontStyles.pageTitle} ${colorTextFooter} text-7xl pl-1`}>
                        Blogpress
                    </div>
                    <div className={`w-[56%] ${fontStyles.bodyText} ${colorTextFooter} px-2 inline-flex gap-2.5`}>
                        Discover fresh perspectives and stay informed with BlogPress, your daily dose of compelling blog posts.
                    </div>
                </div>
                {/* Right */}
                <div className="w-fit pt-2 flex justify-start items-start gap-16 box-border">
                    <div className="w-48 px-2 inline-flex flex-col justify-start items-start gap-6 pt-3">
                        <h2 className={fontStyles.footerHeader}>
                            Contact
                        </h2>
                        <div className=" flex flex-col justify-start items-start gap-2">
                            <a href="#" className={`${fontStyles.bodyText} ${colorTextFooter}`}>
                                President University, Jl. Ki Hajar Dewantara
                            </a>
                            <a href="#" className={`${fontStyles.bodyText} ${colorTextFooter}`}>
                                contact@blogpress.com
                            </a>
                        </div>
                    </div>
                    <div className="w-48 px-2 inline-flex flex-col justify-start items-start gap-6 pt-3">
                        <h2 className={fontStyles.footerHeader}>
                            Community
                        </h2>
                        <div className=" flex flex-col justify-start items-start gap-2">
                            <a href="#" className={`${fontStyles.bodyText} ${colorTextFooter}`}>
                                LinkedIn
                            </a>
                            <a href="#" className={`${fontStyles.bodyText} ${colorTextFooter}`}>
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