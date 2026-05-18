import { Check, Xmark, ChatBubbleQuestion } from "iconoir-react";
import { extendedFeaturesList, SelectablePlan } from "@chatrank/pricing";
import { styled } from "@chatrank/styled";
import { Button, Heading } from "~/rocket-pack";
import { useRef, useState, Fragment, useEffect } from "react";

// Layout
const PlansTableContainer = styled.div('w-full relative');
const TableContainer = styled.div('overflow-hidden rounded-lg border border-gray-200 mt-15 max-md:mt-10');

// Mobile Select
const MobileSelectContainer = styled.div('max-md:block hidden mt-5');
const MobileSelect = styled.select('w-full outline-none px-4 py-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent');

// Table Structure
const Table = styled.table('w-full max-md:table-fixed');
const TableHeader = styled.thead('');
const TableHeaderRow = styled.tr('bg-gray-50');
const TableBody = styled.tbody('');
const TableRow = styled.tr('border-t border-b border-gray-200');

// Table Cells
const TableHeaderCell = styled.th('px-6 py-4 text-left max-md:hidden');
const PlanHeaderCell = styled.th('px-6 py-4 text-center bg-white border-l border-b border-gray-200 max-md:hidden');
const ProductFeaturesHeaderCell = styled.th('px-6 py-4 md:text-left border-t border-b border-gray-200');
const FeatureCell = styled.td('px-6 py-4 bg-white');
const PlanCell = styled.td('px-6 py-4 bg-white border-l border-gray-200 text-center max-md:hidden');
const MobilePlanCell = styled.td('px-6 py-4 bg-white border-l border-gray-200 text-center md:hidden');

// Feature Content
const FeatureContent = styled.div('flex gap-2');
const FeatureInfo = styled.div('');
const FeatureTitle = styled.h4('text-sm font-normal text-gray-900 mb-1');

// Note
const NoteText = styled.div('text-sm text-gray-600');
const NoteContainer = styled.div('text-center');

// Icons
const TooltipIcon = styled.div('cursor-help');
const ChatIcon = styled(ChatBubbleQuestion)('w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0');
const CheckIcon = styled(Check)('w-5 h-5 text-green-600');
const XmarkIcon = styled(Xmark)('w-5 h-5 text-gray-400');
const IconContainer = styled.div('flex justify-center');

// Button
const PlanButton = styled(Button.Anchor)('px-4 max-md:hidden py-2 mt-2 rounded-md text-sm font-medium transition-colors');

// Tooltip
const Tooltip = styled.div('absolute z-50 px-3 py-2 text-sm text-white bg-gray-900 rounded-md shadow-lg pointer-events-none transform -translate-x-1/2 -translate-y-full');
const TooltipArrow = styled.div('absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900');

interface PlanConfig {
  name: SelectablePlan;
  displayName: string;
  buttonText: string;
  buttonVariant: 'primary' | 'secondary';
}

const planConfigs: Record<SelectablePlan, PlanConfig> = {
  core: {
    name: 'core',
    displayName: 'Core',
    buttonText: 'Get started',
    buttonVariant: 'secondary'
  },
  plus: {
    name: 'plus', 
    displayName: 'Plus',
    buttonText: 'Get started',
    buttonVariant: 'secondary'
  },
  pro: {
    name: 'pro',
    displayName: 'Pro', 
    buttonText: 'Get started',
    buttonVariant: 'secondary'
  }
};

const plans: SelectablePlan[] = ['core', 'plus', 'pro'];

type FeatureItem = typeof extendedFeaturesList[number]['features'][number]

export const PlansTable = () => {
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const iconRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [selectedMobilePlan, setSelectedMobilePlan] = useState<SelectablePlan | ''>('');

  const checkSupport = (feature: FeatureItem, plan: SelectablePlan) => {
    const supportItem = feature.support.find(item => {
      const itemPlan = typeof item === 'string' ? item : item.plan;
      return itemPlan === plan;
    });
  
    if (!supportItem) {
      return { supported: false, note: '' };
    }
  
    if (typeof supportItem === 'string') {
      return { supported: true, note: '' };
    }
  
    return { supported: supportItem.supported, note: supportItem.note || '' };
  };

  const renderFeatureCell = (feature: typeof extendedFeaturesList[number]['features'][number], plan: SelectablePlan) => {
    const { supported, note } = checkSupport(feature, plan);
    
    if (!supported) return (
        <IconContainer>
          <XmarkIcon />
        </IconContainer>
      );
    
    if (note) return (
        <NoteContainer>
          <NoteText>{note}</NoteText>
        </NoteContainer>
      );

    return (
      <IconContainer>
        <CheckIcon />
      </IconContainer>
    );
  };

  const renderMobileFeatureCell = () => {
    if (!selectedMobilePlan) {
      return (
        <NoteContainer>
          <NoteText>-</NoteText>
        </NoteContainer>
      );
    }
    return null;
  };

  const updateTooltipPosition = (featureId: string, description: string) => {
    const iconElement = iconRefs.current[featureId];
    const tooltipElement = tooltipRef.current;
    const containerElement = containerRef.current;
    
    if (iconElement && tooltipElement && containerElement) {
      const iconRect = iconElement.getBoundingClientRect();
      const containerRect = containerElement.getBoundingClientRect();
      
      // Calculate position relative to the container
      const relativeLeft = iconRect.left - containerRect.left + iconRect.width / 2;
      const relativeTop = iconRect.top - containerRect.top - 8;
      
      tooltipElement.textContent = description;
      tooltipElement.style.left = `${relativeLeft}px`;
      tooltipElement.style.top = `${relativeTop}px`;
      tooltipElement.style.display = 'block';
    }
  };

  const handleIconMouseEnter = (featureId: string, description: string) => {
    updateTooltipPosition(featureId, description);
  };

  const handleIconMouseLeave = () => {
    const tooltipElement = tooltipRef.current;
    if (tooltipElement) {
      tooltipElement.style.display = 'none';
    }
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedMobilePlan(e.target.value as SelectablePlan | '')
  }

  // Hide tooltip on scroll
  useEffect(() => {
    const handleScroll = () => {
      const tooltipElement = tooltipRef.current;
      if (tooltipElement) {
        tooltipElement.style.display = 'none';
      }
    };

    window.addEventListener('scroll', handleScroll, true);
    return () => {
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, []);

  return (
    <PlansTableContainer ref={containerRef}>
      <Heading level={1} size='3xl' className='text-center'>Compare Plans</Heading>
      
      {/* Mobile Plan Select */}
      <MobileSelectContainer>
        <MobileSelect 
          value={selectedMobilePlan} 
          onChange={handleSelectChange}
        >
          <option value="">Select a plan to compare</option>
          {plans.map((plan) => (
            <option key={plan} value={plan}>
              {planConfigs[plan].displayName}
            </option>
          ))}
        </MobileSelect>
      </MobileSelectContainer>

      <TableContainer>
        <Table>
          <TableHeader>
            <TableHeaderRow>
              <TableHeaderCell />
              {/* Desktop Plan Headers */}
              {plans.map((plan) => (
                <PlanHeaderCell key={plan}>
                  <Heading level={3} size='lg'>
                    {planConfigs[plan].displayName}
                  </Heading>
                  <PlanButton
                    href={`/login`}
                    variant={planConfigs[plan].buttonVariant}
                  >
                    {planConfigs[plan].buttonText}
                  </PlanButton>
                </PlanHeaderCell>
              ))}
            </TableHeaderRow>
          </TableHeader>
          
          <TableBody>
            {extendedFeaturesList.map((group) => (
              <Fragment key={group.title}>
                <ProductFeaturesHeaderCell>
                  <Heading level={3} size='lg' weight='medium'>{group.title}</Heading>
                </ProductFeaturesHeaderCell> 
                {group.features.map((feature) => (
                  <TableRow key={feature.title}>
                    <FeatureCell>
                      <FeatureContent>
                        <FeatureInfo>
                          <FeatureTitle>
                            {feature.title}
                          </FeatureTitle>
                        </FeatureInfo>
                        <TooltipIcon
                          ref={(el: HTMLDivElement | null) => { iconRefs.current[feature.id] = el; }}
                          onMouseEnter={() => handleIconMouseEnter(feature.id, feature.description)}
                          onMouseLeave={handleIconMouseLeave}
                        >
                          <ChatIcon />
                        </TooltipIcon>
                      </FeatureContent>
                    </FeatureCell>
                    {/* Desktop Plan Cells */}
                    {plans.map((plan) => (
                      <PlanCell key={`${feature.title}-${plan}`}>
                        {renderFeatureCell(feature, plan)}
                      </PlanCell>
                    ))}
                    {/* Mobile Plan Cell */}
                    <MobilePlanCell>
                      {selectedMobilePlan ? renderFeatureCell(feature, selectedMobilePlan) : renderMobileFeatureCell()}
                    </MobilePlanCell>
                  </TableRow>
                ))}
              </Fragment>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Tooltip
        ref={tooltipRef}
        style={{
          display: 'none',
          maxWidth: '200px'
        }}
      >
        <TooltipArrow />
      </Tooltip>
    </PlansTableContainer>
  );
};