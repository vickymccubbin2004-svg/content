import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { ChristmasWishlist } from "./Wishlist";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="ChristmasWishlist"
        component={ChristmasWishlist}
        durationInFrames={390}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
