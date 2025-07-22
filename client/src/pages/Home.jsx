import { titleFontStyle } from '../styles/fontStyles.js';
import { headerFontStyle } from '../styles/fontStyles.js';
import { textFontStyle } from '../styles/fontStyles.js';

import Navbar from "../components/Navbar.jsx";

export default function Home() {
    const dummyData = [
        {
            id: 1,
            title: "Announced: Informatics – Introducing REGENETICS 2026",
            description: "We’re ecstatic to share that PUMA Informatics Regeneration 2025 is almost here! Prepare to join PUMA Informatics as we soon welcome new members! Stay tuned for updates and be among the first to embark on this thrilling adventure with us!",
            image: "",
        },
        {
            id: 2,
            title: "Event Highlights – Tech Fair 2025",
            description: "Our recent Tech Fair gathered hundreds of enthusiasts exploring the future of AI, robotics, and informatics. Check out the snapshots and key takeaways!",
            image: "",
        },
        {
            id: 3,
            title: "Member Achievements – Top Hackathon Winners",
            description: "Congratulations to our Informatics team for securing the top prize at the National Hackathon 2025. Their innovation in smart health monitoring is truly groundbreaking.",
            image: "",
        },
        {
            id: 4,
            title: "Workshops Incoming: Master Flutter",
            description: "Ready to level up your mobile dev skills? Our upcoming Flutter workshops will guide you from basic widgets to deploying your own app.",
            image: "",
        },
        {
            id: 5,
            title: "Behind the Scenes – Informatics Board 2025",
            description: "Meet the dedicated minds driving our organization forward. From event planning to partnerships, they keep the gears turning.",
            image: "",
        },
        {
            id: 6,
            title: "Upcoming Elections: Shape the Future",
            description: "It’s almost time for new leadership! Get involved and have your say in who will guide Informatics through 2026.",
            image: "",
        },
        {
            id: 7,
            title: "Alumni Spotlight: Innovating in the Industry",
            description: "Our alumni continue to shine. Learn how past Informatics members are pushing boundaries in tech companies worldwide.",
            image: "",
        },
    ];

    return (
        <div className="flex flex-col w-full min-w-[320px]">
            <Navbar />

            {/* Header */}
            <div className="flex w-full mt-[22%] px-[20px] pt-[50px] pb-[15px]">
                <p className={titleFontStyle}>BlogPress</p>
            </div>

            <div className="flex flex-col box-border w-full">
                <div className="pt-[50px] pb-[15px] px-[30px]">
                    <p className={headerFontStyle}>Latest</p>
                </div>

                {/* Scrollable Container Wrapper */}
                <div className="overflow-hidden">
                    {/* Actual Scrolling Container */}
                    <div
                    className="flex overflow-x-auto scroll-smooth snap-x snap-mandatory gap-[16px] px-[30px] scroll-px-[30px] pb-8"
                    >
                        {dummyData.map((item) => (
                            <div
                            key={item.id}
                            className="flex-shrink-0 w-[420px] snap-start flex flex-col gap-2"
                            >
                            {/* Image */}
                            <div className="h-[480px] bg-blue-200">
                                <img
                                src={item.image}
                                alt={item.title}
                                className="w-full h-full object-cover"
                                />
                            </div>

                            {/* Title */}
                            <div>
                                <p className="font-bold">{item.title}</p>
                            </div>

                            {/* Description */}
                            <div>
                                <p className={textFontStyle}>{item.description}</p>
                            </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}